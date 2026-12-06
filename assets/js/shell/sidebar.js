(() => {
  const { ICONS, renderIcon } = window.AppIcons;

  function notesIndexPath() {
    return "/assets/generated/archives-index.json";
  }

  function sortNotes(notes) {
    return [...notes].sort(
      (a, b) =>
        (b.updated || "").localeCompare(a.updated || "") ||
        (b.created || "").localeCompare(a.created || "") ||
        a.category.localeCompare(b.category) ||
        a.collection.localeCompare(b.collection) ||
        a.title.localeCompare(b.title),
    );
  }
  let noteIndexRequest;
  function loadNoteIndex() {
    if (!noteIndexRequest)
      noteIndexRequest = fetch(notesIndexPath())
        .then((response) => {
          if (!response.ok) throw new Error("Cannot load the note directory");
          return response.json();
        })
        .then((notes) =>
          notes.map((note) => ({
            ...note,
            tags: Array.isArray(note.tags) ? note.tags : [],
            created: note.created || note.date || "",
            updated: note.updated || "",
          })),
        )
        .catch((error) => {
          noteIndexRequest = null;
          throw error;
        });
    return noteIndexRequest;
  }
  function categorySelectionFromLocation() {
    const route = window.ArchiveRoutes.parseCurrentLocation();

    return {
      category: route.category,
      collection: route.collection,
    };
  }

  function buildCategoryArchive(notes) {
    const categories = new Map();

    notes.forEach((note) => {
      if (!note.category || !note.collection) {
        return;
      }

      if (!categories.has(note.category)) {
        categories.set(note.category, {
          name: note.category,
          totalNotes: 0,
          collections: new Map(),
        });
      }

      const category = categories.get(note.category);
      category.totalNotes += 1;

      if (!category.collections.has(note.collection)) {
        category.collections.set(note.collection, {
          name: note.collection,
          noteCount: 0,
        });
      }

      category.collections.get(note.collection).noteCount += 1;
    });

    return [...categories.values()]
      .sort((left, right) => left.name.localeCompare(right.name))
      .map((category) => ({
        ...category,
        collections: [...category.collections.values()].sort((left, right) =>
          left.name.localeCompare(right.name),
        ),
      }));
  }

  const displayNames = {
    DATABASE: "Database",
    JAVA: "Java",
    mysql: "MySQL",
    jpa: "JPA",
    api: "API",
    sql: "SQL",
    "spring-data-jpa": "Spring Data JPA",
    "apache-poi": "Apache POI",
    csv: "CSV",
    xlsx: "XLSX",
    oop: "OOP",
    notnull: "@NotNull",
    http: "HTTP",
    aop: "AOP",
    aws: "AWS",
    di: "DI",
    openapi: "OpenAPI",
  };
  function displayName(value) {
    if (Object.hasOwn(displayNames, value)) return displayNames[value];
    return String(value || "")
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }
  window.ArchiveTaxonomy = {
    buildCategoryArchive,
    notesIndexPath,
    displayName,
    sortNotes,
    loadNoteIndex,
  };
  const mount = document.getElementById("sidebar-categories");
  if (!mount) return;
  let selection = categorySelectionFromLocation();

  let hovered = null;
  let focused = null;
  let toggled = null;
  let toggleOpen = false;
  let hoverTimer;
  let pendingHover;

  function cancelHover() {
    clearTimeout(hoverTimer);
    pendingHover = undefined;
  }
  function preview(group, delay) {
    if (group === hovered) return cancelHover();
    if (group === pendingHover) return;
    cancelHover();
    pendingHover = group;
    hoverTimer = setTimeout(() => {
      if (toggled && toggled !== group && !toggleOpen) toggled = null;
      hovered = group;
      pendingHover = undefined;
      syncBranches();
    }, delay);
  }
  // Expanding a row can move a sibling under a stationary pointer.
  mount.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch") preview(event.target.closest(".sidebar__group"), 150);
  });
  mount.addEventListener("pointerleave", () => preview(null, 200));

  function syncBranches() {
    for (const group of mount.children) {
      const button = group.querySelector("button");
      if (!button) continue;
      const current = group.dataset.categoryName === selection.category;
      const expanded =
        group === toggled ? toggleOpen : current || group === hovered || group === focused;
      group.toggleAttribute("data-current-branch", current);
      button.setAttribute("aria-expanded", String(expanded));
      group.querySelector(".sidebar-sublist-reveal").inert = !expanded;
    }
  }
  function markSelection() {
    for (const link of mount.querySelectorAll("[data-category-trigger], [data-collection-name]")) {
      const active =
        link.closest("[data-category-name]").dataset.categoryName === selection.category &&
        (link.dataset.collectionName || null) === selection.collection;
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    syncBranches();
    requestAnimationFrame(revealCurrentLink);
  }
  function revealCurrentLink() {
    const link = mount.querySelector('[aria-current="page"]');
    if (!link || !mount.clientHeight || link.closest("[inert]")) return;
    const pane = mount.getBoundingClientRect();
    const row = link.getBoundingClientRect();
    if (row.bottom > pane.bottom) mount.scrollTop += row.bottom - pane.bottom;
    else if (row.top < pane.top) mount.scrollTop -= pane.top - row.top;
  }
  mount.addEventListener("transitionend", (event) => {
    if (
      event.propertyName === "grid-template-rows" &&
      event.target.closest("[data-current-branch]")
    )
      revealCurrentLink();
  });
  document
    .querySelector(".library-trigger")
    .addEventListener("click", () => requestAnimationFrame(revealCurrentLink));
  function makeLink(className, label, count, href) {
    const link = document.createElement("a");
    link.className = className;
    link.href = href;
    link.append(document.createTextNode(label));
    const quantity = document.createElement("span");
    quantity.className = "library-count";
    quantity.textContent = String(count);
    link.append(quantity);
    return link;
  }
  function renderSidebarCategories(categories) {
    const groups = categories.map((category, index) => {
      const group = document.createElement("div");
      group.className = "sidebar__group";
      group.dataset.categoryName = category.name;
      const link = makeLink(
        "sidebar-link",
        category.name,
        category.totalNotes,
        window.ArchiveRoutes.buildCategoryPath(category.name),
      );
      link.dataset.categoryTrigger = "true";
      const row = document.createElement("div");
      row.className = "sidebar-branch-row";
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "sidebar-branch-toggle";
      toggle.setAttribute("aria-label", category.name + " collections");
      toggle.setAttribute("aria-controls", "rail-collections-" + index);
      toggle.innerHTML = renderIcon(ICONS.navigation.next);
      row.append(toggle, link);
      const children = document.createElement("div");
      children.className = "sidebar-sublist";
      const reveal = document.createElement("div");
      reveal.className = "sidebar-sublist-reveal";
      reveal.id = "rail-collections-" + index;
      for (const collection of category.collections) {
        const child = makeLink(
          "sidebar-sublist__item",
          displayName(collection.name),
          collection.noteCount,
          window.ArchiveRoutes.buildCollectionPath(category.name, collection.name),
        );
        child.dataset.collectionName = collection.name;
        children.append(child);
      }
      reveal.append(children);
      group.append(row, reveal);
      toggle.addEventListener("click", () => {
        cancelHover();
        toggleOpen = reveal.inert;
        toggled = group;
        syncBranches();
      });
      group.addEventListener("focusin", (event) => {
        if (event.target.matches("a:focus-visible")) focused = group;
        syncBranches();
      });
      group.addEventListener("focusout", (event) => {
        if (!group.contains(event.relatedTarget)) {
          if (focused === group) focused = null;
          syncBranches();
        }
      });
      group.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || reveal.inert) return;
        cancelHover();
        event.preventDefault();
        toggle.focus({ preventScroll: true });
        toggled = group;
        toggleOpen = false;
        syncBranches();
      });
      return group;
    });
    mount.replaceChildren(...groups);
    markSelection();
  }
  mount.addEventListener("click", (event) => {
    const link = event.target.closest("[data-category-trigger], [data-collection-name]");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.dispatchEvent(
      new CustomEvent("archive:navigate", {
        detail: {
          category: link.closest("[data-category-name]").dataset.categoryName,
          collection: link.dataset.collectionName || null,
        },
      }),
    );
  });
  window.addEventListener("sidebar:set-selection", (event) => {
    cancelHover();
    hovered = focused = toggled = null;
    selection = { category: event.detail.category, collection: event.detail.collection };
    markSelection();
  });
  window.addEventListener("sidebar:clear-selection", () => {
    cancelHover();
    hovered = focused = toggled = null;
    selection = { category: null, collection: null };
    markSelection();
  });
  async function initializeSidebarCategories() {
    const mount = document.getElementById("sidebar-categories");

    if (!mount) {
      return;
    }

    try {
      const notes = sortNotes(await loadNoteIndex());
      document.getElementById("all-notes-count").textContent = String(notes.length);
      renderSidebarCategories(buildCategoryArchive(notes));
    } catch {
      mount.innerHTML =
        '<p class="note-detail__rail-empty">Notes are unavailable until the notes index is generated.</p>';
    }
  }

  initializeSidebarCategories();
})();
