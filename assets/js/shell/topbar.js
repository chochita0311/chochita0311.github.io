(() => {
  const root = document.getElementById("topbar-categories");
  const toggle = document.getElementById("topbar-collections-toggle");
  const panel = document.getElementById("topbar-categories-panel");
  let active = null;
  let hoverTimer;
  let pinned = false;
  let loadingMenu = false;
  function show(open) {
    toggle.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    if (open) {
      choose(active);
      fillMenu();
    } else {
      pinned = false;
      clearTimeout(hoverTimer);
      choose(null);
    }
  }
  function menuLink(label, href, category, collection) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    if (category) link.dataset.topbarCategory = category;
    if (collection) link.dataset.topbarCollection = collection;
    return link;
  }
  const scopeList = document.createElement("div");
  scopeList.className = "menu-scopes";
  const branches = new Map();
  const all = menuLink("All notes", window.ArchiveRoutes.buildArchiveHomePath());
  all.className = "menu-overview";
  all.addEventListener("pointerenter", () => choose(null));
  all.addEventListener("focus", () => choose(null));
  const directory = document.createElement("div");
  directory.className = "menu-directory";
  panel.append(all, scopeList, directory);

  function choose(branch) {
    clearTimeout(hoverTimer);
    active = branch;
    for (const entry of branches.values()) {
      const selected = entry === active;
      entry.group.toggleAttribute("data-current", selected);
      entry.list.toggleAttribute("data-current", selected);
      entry.list.inert = Boolean(active && !selected);
      entry.toggle.setAttribute("aria-expanded", String(!panel.hidden && !entry.list.inert));
    }
  }

  async function fillMenu() {
    if (loadingMenu || branches.size) return;
    loadingMenu = true;
    try {
      const taxonomy = window.ArchiveTaxonomy;
      const mobile = document.querySelector("[data-mobile-note-menu]");
      for (const [index, category] of taxonomy
        .buildCategoryArchive(await taxonomy.loadNoteIndex())
        .entries()) {
        const group = document.createElement("div");
        group.className = "menu-branch";
        const link = menuLink(
          category.name,
          window.ArchiveRoutes.buildCategoryPath(category.name),
          category.name,
        );
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-label", category.name + " collections");
        button.setAttribute("aria-expanded", "false");
        button.innerHTML = window.AppIcons.renderIcon(window.AppIcons.ICONS.navigation.next);
        const list = document.createElement("nav");
        list.className = "menu-collections";
        list.id = "menu-collections-" + index;
        list.setAttribute("aria-label", category.name + " collections");
        button.setAttribute("aria-controls", list.id);
        for (const collection of category.collections) {
          list.append(
            menuLink(
              taxonomy.displayName(collection.name),
              window.ArchiveRoutes.buildCollectionPath(category.name, collection.name),
              category.name,
              collection.name,
            ),
          );
        }
        const branch = { group, list, toggle: button };
        branches.set(group, branch);
        group.append(link, button);
        directory.append(list);
        scopeList.append(group);
        button.addEventListener("click", () => choose(active === branch ? null : branch));
        if (mobile) {
          const section = document.createElement("div");
          section.append(
            link.cloneNode(true),
            ...[...list.querySelectorAll("a")].map((child) => child.cloneNode(true)),
          );
          mobile.append(section);
        }
      }
      choose(active);
    } catch {
      // All notes remains a usable destination while the index is unavailable.
    } finally {
      loadingMenu = false;
    }
  }
  scopeList.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const group = event.target.closest(".menu-branch, a");
    if (!group) return;
    const next = branches.get(group.closest(".menu-branch")) || null;
    clearTimeout(hoverTimer);
    if (!active || next === active) choose(next);
    else hoverTimer = setTimeout(() => choose(next), 90);
  });
  scopeList.addEventListener("pointerleave", () => clearTimeout(hoverTimer));
  scopeList.addEventListener("focusin", (event) => {
    if (event.target.matches("a"))
      choose(branches.get(event.target.closest(".menu-branch")) || null);
  });
  panel.addEventListener("keydown", (event) => {
    const branch = branches.get(event.target.closest(".menu-branch"));
    if (
      branch &&
      (event.key === "ArrowRight" ||
        (event.key === "Tab" && !event.shiftKey && event.target === branch.toggle))
    ) {
      event.preventDefault();
      choose(branch);
      branch.list.querySelector("a")?.focus();
      return;
    }
    const section = event.target.closest(".menu-collections");
    if (!section) return;
    const owner = [...branches.values()].find((entry) => entry.list === section);
    if (
      event.key === "ArrowLeft" ||
      (event.key === "Tab" && event.shiftKey && event.target === section.querySelector("a"))
    ) {
      event.preventDefault();
      choose(owner);
      owner.toggle.focus();
    } else if (
      event.key === "Tab" &&
      !event.shiftKey &&
      event.target === section.lastElementChild
    ) {
      const next = owner.group.nextElementSibling?.querySelector("a");
      if (next) {
        event.preventDefault();
        next.focus();
      }
    }
  });
  document.getElementById("topbar-categories-trigger").addEventListener("click", () => show(false));
  toggle.addEventListener("click", () => {
    pinned = !pinned;
    show(pinned);
  });
  root.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") show(true);
  });
  root.addEventListener("pointerleave", () => {
    if (!pinned && !root.contains(document.activeElement)) show(false);
  });
  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget)) show(false);
  });
  document.addEventListener("click", (event) => {
    if (!root.contains(event.target)) show(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      show(false);
      toggle.focus();
    }
  });
  panel.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    show(false);
  });
  fillMenu();
})();
