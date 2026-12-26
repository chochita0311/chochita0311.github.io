export function createRailGroups(
  document,
  categories,
  selected,
  routes,
  displayName,
  { ICONS, renderIcon },
) {
  function makeLink(className, label, count, href) {
    const link = document.createElement("a");
    link.className = className;
    link.href = href;
    const name = document.createElement("span");
    name.className = "library-label";
    name.textContent = label;
    const quantity = document.createElement("span");
    quantity.className = "library-count";
    quantity.textContent = String(count);
    link.append(name, quantity);
    return link;
  }
  return categories.map((category, index) => {
    const group = document.createElement("li");
    group.className = "sidebar__group";
    group.dataset.categoryName = category.name;
    const link = makeLink(
      "sidebar-link",
      category.name,
      category.totalNotes,
      routes.buildCategoryPath(category.name),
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
    const current = category.name === selected.category;
    group.toggleAttribute("data-current-branch", current);
    toggle.setAttribute("aria-expanded", String(current));
    reveal.toggleAttribute("inert", !current);
    if (current && !selected.collection) link.setAttribute("aria-current", "page");
    for (const collection of category.collections) {
      const child = makeLink(
        "sidebar-sublist__item",
        displayName(collection.name),
        collection.noteCount,
        routes.buildCollectionPath(category.name, collection.name),
      );
      child.dataset.collectionName = collection.name;
      if (current && collection.name === selected.collection)
        child.setAttribute("aria-current", "page");
      const item = document.createElement("li");
      item.append(child);
      children.append(item);
    }
    reveal.append(children);
    group.append(row, reveal);
    return group;
  });
}

export function mountNotesRail({ ICONS, renderIcon }, taxonomy) {
  const { buildCategoryArchive, displayName, sortNotes, loadNoteIndex } = taxonomy;
  const mount = document.getElementById("sidebar-categories");
  if (!mount) return;
  let selection = { category: null, collection: null };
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
  function bindGroups() {
    for (const group of mount.querySelectorAll(".sidebar__group")) {
      const toggle = group.querySelector("button");
      const reveal = group.querySelector(".sidebar-sublist-reveal");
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
    }
    markSelection();
  }
  mount.addEventListener("click", (event) => {
    const link = event.target.closest("[data-category-trigger], [data-collection-name]");
    // Generated links remain native while the in-page router is still starting.
    if (
      !link ||
      document.querySelector("[data-prerendered]") ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const followLink = window.dispatchEvent(
      new CustomEvent("archive:navigate", {
        cancelable: true,
        detail: {
          category: link.closest("[data-category-name]").dataset.categoryName,
          collection: link.dataset.collectionName || null,
          focusResults: event.detail === 0,
        },
      }),
    );
    if (!followLink) event.preventDefault();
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
      selection = window.ArchiveRoutes.resolveScope(
        window.ArchiveRoutes.parseCurrentLocation(),
        notes,
      );
      document.getElementById("all-notes-count").textContent = String(notes.length);
      mount.replaceChildren(
        ...createRailGroups(
          document,
          buildCategoryArchive(notes),
          selection,
          window.ArchiveRoutes,
          displayName,
          { ICONS, renderIcon },
        ),
      );
      bindGroups();
    } catch {
      mount.innerHTML =
        '<li class="note-detail__rail-empty">Notes are unavailable until the notes index is generated.</li>';
    }
  }

  // Keep the generated branches and focus intact. Older cached shells have no branches.
  if (mount.querySelector(".sidebar__group")) {
    const branch = mount.querySelector("[data-current-branch]");
    selection = {
      category: branch?.dataset.categoryName ?? null,
      collection: branch?.querySelector('[aria-current="page"]')?.dataset.collectionName ?? null,
    };
    bindGroups();
  } else initializeSidebarCategories();
}
