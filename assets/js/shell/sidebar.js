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
  const manualExpansion = new Map();
  let hovered = null;
  let focused = null;
  let hoverTarget = null;
  let hoverTimer;
  let revealAfterExpansion = null;

  function syncBranches() {
    for (const group of mount.querySelectorAll(".sidebar__group")) {
      const open =
        manualExpansion.get(group) ??
        (group.dataset.categoryName === selection.category ||
          group === hovered ||
          group === focused);
      group.querySelector("button").setAttribute("aria-expanded", String(open));
      group.querySelector(".sidebar-sublist-reveal").inert = !open;
    }
  }
  function preview(group, delay) {
    if (hoverTarget === group) return;
    clearTimeout(hoverTimer);
    hoverTarget = group;
    hoverTimer = setTimeout(() => {
      if (group !== hovered && manualExpansion.get(group) === false) manualExpansion.delete(group);
      hovered = group;
      syncBranches();
    }, delay);
  }
  // A moving branch can pass underneath a stationary pointer. Only real movement changes preview.
  mount.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || mount.closest("dialog")) return;
    preview(event.target.closest(".sidebar__group"), 150);
  });
  mount.addEventListener("pointerleave", () => preview(null, 200));

  function markSelection() {
    for (const group of mount.children) {
      if (!group.dataset.categoryName) continue;
      const current = group.dataset.categoryName === selection.category;
      group.toggleAttribute("data-current-branch", current);
      for (const link of group.querySelectorAll("a")) {
        if (current && (link.dataset.collectionName || null) === selection.collection)
          link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      }
    }
    syncBranches();
    revealAfterExpansion = mount.querySelector("[data-current-branch] .sidebar-sublist-reveal");
    requestAnimationFrame(revealCurrentLink);
  }
  function revealCurrentLink() {
    const link = mount.querySelector('[aria-current="page"]');
    const rail = mount.closest(".note-library");
    if (!link || link.closest("[inert]") || !link.getClientRects().length || !rail.clientHeight)
      return;
    const pane = rail.getBoundingClientRect();
    const row = link.getBoundingClientRect();
    if (row.bottom > pane.bottom) rail.scrollTop += row.bottom - pane.bottom;
    else if (row.top < pane.top) rail.scrollTop -= pane.top - row.top;
  }
  mount.addEventListener("transitionend", (event) => {
    if (event.target === revealAfterExpansion && event.propertyName === "grid-template-rows") {
      revealAfterExpansion = null;
      revealCurrentLink();
    }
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
      const group = document.createElement("li");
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
      const children = document.createElement("ul");
      children.className = "sidebar-sublist";
      const reveal = document.createElement("div");
      reveal.className = "sidebar-sublist-reveal";
      reveal.id = toggle.getAttribute("aria-controls");
      reveal.inert = true;
      for (const collection of category.collections) {
        const child = makeLink(
          "sidebar-sublist__item",
          displayName(collection.name),
          collection.noteCount,
          window.ArchiveRoutes.buildCollectionPath(category.name, collection.name),
        );
        child.dataset.collectionName = collection.name;
        const item = document.createElement("li");
        item.append(child);
        children.append(item);
      }
      reveal.append(children);
      group.append(row, reveal);
      toggle.addEventListener("click", () => {
        clearTimeout(hoverTimer);
        manualExpansion.set(group, reveal.inert);
        revealAfterExpansion = null;
        syncBranches();
      });
      group.addEventListener("focusin", (event) => {
        if (event.target.matches("a:focus-visible")) {
          focused = group;
          syncBranches();
        }
      });
      group.addEventListener("focusout", (event) => {
        if (focused === group && !group.contains(event.relatedTarget)) {
          focused = null;
          syncBranches();
        }
      });
      group.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || reveal.inert) return;
        event.preventDefault();
        clearTimeout(hoverTimer);
        manualExpansion.set(group, false);
        revealAfterExpansion = null;
        toggle.focus({ preventScroll: true });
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
          focusResults: event.detail === 0,
        },
      }),
    );
  });
  function selectScope(category, collection, revealCategory) {
    if (selection.category === category && selection.collection === collection) {
      if (!revealCategory) return;
      manualExpansion.delete(mount.querySelector("[data-current-branch]"));
    } else {
      clearTimeout(hoverTimer);
      hovered = hoverTarget = focused = null;
      manualExpansion.clear();
      selection = { category, collection };
    }
    markSelection();
  }
  window.addEventListener("sidebar:set-selection", (event) => {
    selectScope(event.detail.category, event.detail.collection, event.detail.revealCategory);
  });
  window.addEventListener("sidebar:clear-selection", () => {
    selectScope(null, null);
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
        '<li class="note-detail__rail-empty">Notes are unavailable until the notes index is generated.</li>';
    }
  }

  initializeSidebarCategories();
})();
