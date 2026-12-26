(() => {
  const root = document.getElementById("topbar-categories");
  const toggle = document.getElementById("topbar-collections-toggle");
  const panel = document.getElementById("topbar-categories-panel");
  let active = null;
  let pinned = false;
  let hoverDismissed = false;
  let menuTimer;
  let branchTimer;
  let pendingBranch = null;
  let departure = null;
  let travelX = 0;
  function cancelMenuTimer() {
    clearTimeout(menuTimer);
    menuTimer = null;
  }
  function cancelBranch() {
    clearTimeout(branchTimer);
    pendingBranch = null;
    departure = null;
  }
  function show(open) {
    cancelMenuTimer();
    cancelBranch();
    const wasClosed = panel.hidden;
    toggle.setAttribute("aria-expanded", String(open));
    panel.inert = !open;
    panel.hidden = !open;
    if (open) {
      choose(wasClosed ? null : active);
      fillMenu();
    } else {
      pinned = false;
      active = null;
      for (const entry of branches.values()) entry.toggle.setAttribute("aria-expanded", "false");
    }
  }
  function menuLink(label, href, category, collection) {
    const link = document.createElement("a");
    link.href = href;
    const name = document.createElement("span");
    name.className = "menu-label";
    name.textContent = label;
    link.append(name);
    if (category) link.dataset.topbarCategory = category;
    if (collection) link.dataset.topbarCollection = collection;
    return link;
  }
  function appendNoteCount(link, count) {
    const number = document.createElement("small");
    number.className = "menu-note-count";
    number.textContent = String(count);
    number.setAttribute("aria-hidden", "true");
    link.setAttribute("aria-description", count === 1 ? "1 note" : count + " notes");
    link.append(number);
  }
  const branches = new Map();
  const overview = panel.querySelector(".menu-overview");
  let menuRequested = Boolean(overview);
  const all = overview || menuLink("All notes", window.ArchiveRoutes.buildArchiveHomePath());
  const scopeList = panel.querySelector(".menu-scopes") || document.createElement("div");
  const directory = panel.querySelector(".menu-directory") || document.createElement("div");
  if (!overview) {
    all.className = "menu-overview";
    all.insertAdjacentHTML(
      "afterbegin",
      window.AppIcons.renderIcon(window.AppIcons.ICONS.navigation.notes),
    );
    scopeList.className = "menu-scopes";
    directory.className = "menu-directory";
    panel.append(all, scopeList, directory);
  }
  all.addEventListener("pointerenter", cancelBranch);

  // Generated menus and clients that still build the links on demand share these bindings.
  function bindBranches() {
    for (const group of scopeList.querySelectorAll(".menu-branch")) {
      const button = group.querySelector("button");
      const list = document.getElementById(button.getAttribute("aria-controls"));
      const name = group.querySelector("a").dataset.topbarCategory;
      const branch = { name, group, list, toggle: button };
      branches.set(group, branch);
      button.addEventListener("click", () => {
        choose(branch);
        list.querySelector("a")?.focus();
      });
    }
    choose(panel.hidden ? null : active);
  }

  function choose(branch) {
    cancelBranch();
    const category = document.querySelector(".sidebar__group[data-current-branch]")?.dataset
      .categoryName;
    active =
      branch ||
      [...branches.values()].find((entry) => entry.name === category) ||
      branches.values().next().value;
    for (const entry of branches.values()) {
      const selected = entry === active;
      entry.group.toggleAttribute("data-current", selected);
      entry.list.toggleAttribute("data-current", selected);
      entry.list.toggleAttribute("inert", !selected);
      entry.toggle.setAttribute("aria-expanded", String(!panel.hidden && selected));
    }
  }

  async function fillMenu() {
    if (menuRequested) return;
    menuRequested = true;
    const taxonomy = window.ArchiveTaxonomy;
    const mobile = document.querySelector("[data-mobile-note-menu]");
    let notes;
    try {
      notes = await taxonomy.loadNoteIndex();
    } catch {
      // All notes remains a usable destination while the index is unavailable.
      menuRequested = false;
      return;
    }
    appendNoteCount(all, notes.length);
    for (const [index, category] of taxonomy.buildCategoryArchive(notes).entries()) {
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
        const destination = menuLink(
          taxonomy.displayName(collection.name),
          window.ArchiveRoutes.buildCollectionPath(category.name, collection.name),
          category.name,
          collection.name,
        );
        appendNoteCount(destination, collection.noteCount);
        list.append(destination);
      }
      group.append(link, button);
      directory.append(list);
      scopeList.append(group);
      if (mobile) {
        const section = document.createElement("div");
        section.append(
          link.cloneNode(true),
          ...[...list.querySelectorAll("a")].map((child) => child.cloneNode(true)),
        );
        mobile.append(section);
      }
    }
    bindBranches();
  }
  function movingTowardCollections(x, y) {
    if (!departure || x <= travelX) return false;
    const edge = active.list.getBoundingClientRect();
    const progress = (x - departure.x) / (edge.left - departure.x);
    if (progress <= 0 || progress > 1) return false;
    // Keep the current links accessible while crossing a sibling toward their near edge.
    const top = departure.y + (edge.top - departure.y) * progress;
    const bottom = departure.y + (edge.bottom - departure.y) * progress;
    if (y < top || y > bottom) return false;
    travelX = x;
    return true;
  }
  function previewBranch(event) {
    if (event.pointerType === "touch") return;
    const branch = branches.get(event.target.closest(".menu-branch"));
    if (!branch || directory.querySelector("a:focus-visible")) {
      cancelBranch();
      return;
    }
    if (branch === active) {
      cancelBranch();
      departure = { x: event.clientX, y: event.clientY };
      travelX = event.clientX;
      return;
    }
    if (branch === pendingBranch && !movingTowardCollections(event.clientX, event.clientY)) return;
    clearTimeout(branchTimer);
    pendingBranch = branch;
    branchTimer = setTimeout(() => choose(branch), 150);
  }
  scopeList.addEventListener("pointerover", previewBranch);
  scopeList.addEventListener("pointermove", previewBranch);
  scopeList.addEventListener("pointerleave", cancelBranch);
  directory.addEventListener("focusin", cancelBranch);
  scopeList.addEventListener("focusin", (event) => {
    if (event.target.matches("a"))
      choose(branches.get(event.target.closest(".menu-branch")) || null);
  });
  panel.addEventListener("keydown", (event) => {
    const branch = branches.get(event.target.closest(".menu-branch"));
    if (branch && event.key === "Tab" && event.shiftKey && event.target.matches("a")) {
      const previous = branches.get(branch.group.previousElementSibling);
      if (previous) {
        event.preventDefault();
        choose(previous);
        previous.list.lastElementChild?.focus();
      }
      return;
    }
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
    pinned = panel.hidden;
    hoverDismissed = !pinned && root.matches(":hover");
    show(pinned);
  });
  root.addEventListener("pointerenter", cancelMenuTimer);
  root.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch" && panel.hidden && !menuTimer && !hoverDismissed)
      menuTimer = setTimeout(() => show(true), 110);
  });
  root.addEventListener("pointerleave", () => {
    hoverDismissed = false;
    cancelMenuTimer();
    cancelBranch();
    if (!panel.hidden && !pinned && !root.contains(document.activeElement))
      menuTimer = setTimeout(() => show(false), 200);
  });
  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget)) show(false);
  });
  document.addEventListener("click", (event) => {
    if (!root.contains(event.target)) show(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (root.matches(":hover")) hoverDismissed = true;
    cancelMenuTimer();
    if (panel.hidden) return;
    event.preventDefault();
    const restoreFocus = root.contains(document.activeElement);
    show(false);
    if (restoreFocus) toggle.focus();
  });
  panel.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    show(false);
  });
  if (overview) bindBranches();
  else return fillMenu();
  toggle.setAttribute("data-ready", "");
  if (toggle.hasAttribute("data-open-on-ready") && panel.hidden && toggle.getClientRects().length)
    toggle.click();
})();
