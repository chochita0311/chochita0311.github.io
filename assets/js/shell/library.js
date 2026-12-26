(() => {
  const drawer = document.getElementById("library-dialog");
  const panel = document.querySelector("[data-library-panel]");
  const trigger = document.querySelector(".library-trigger");
  const search = document.getElementById("shell-search");
  const searchToggle = document.querySelector(".mobile-search");
  const narrow = matchMedia("(max-width: 860px)");
  const compactSearch = matchMedia("(max-width: 600px)");
  const marker = document.createComment("Library panel");
  panel?.before(marker);

  function placeLibrary() {
    if (drawer.open) drawer.close();
    if (!panel) return;
    if (narrow.matches) drawer.querySelector(".drawer-routes").after(panel);
    else marker.after(panel);
  }
  function showSearch(open) {
    if (!search) return;
    searchToggle.setAttribute("aria-expanded", String(open));
    search.classList.toggle("is-open", open);
    if (open) search.querySelector("input").focus();
  }
  placeLibrary();
  narrow.addEventListener("change", placeLibrary);
  compactSearch.addEventListener("change", () => showSearch(false));
  trigger.setAttribute("aria-expanded", "false");
  trigger.addEventListener("click", () => {
    showSearch(false);
    drawer.showModal();
    trigger.setAttribute("aria-expanded", "true");
  });
  drawer.onclose = () => trigger.setAttribute("aria-expanded", String(drawer.open));
  // Release the modal before a route link tries to focus the results behind it.
  drawer.addEventListener(
    "click",
    (event) => {
      if (event.target.closest("a, [data-close-library], [data-popular-tag]")) {
        drawer.close();
      } else if (event.target === drawer) {
        const box = drawer.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          drawer.close();
      }
    },
    { capture: true },
  );
  searchToggle?.addEventListener("click", () => showSearch(!search.classList.contains("is-open")));
  for (const control of [trigger, searchToggle]) {
    if (!control) continue;
    control.setAttribute("data-ready", "");
    if (control.hasAttribute("data-open-on-ready") && control.getClientRects().length)
      control.click();
  }
  document.addEventListener("click", (event) => {
    if (
      search?.classList.contains("is-open") &&
      !search.contains(event.target) &&
      !searchToggle.contains(event.target)
    )
      showSearch(false);
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "/" &&
      compactSearch.matches &&
      search &&
      !drawer.open &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.target.closest("input, textarea, [contenteditable=true]")
    ) {
      event.preventDefault();
      showSearch(true);
    }
    if (event.key === "Escape" && search?.classList.contains("is-open")) {
      showSearch(false);
      searchToggle.focus();
    }
  });

  const preview = ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname);
  const published = location.origin + "/" === window.ArchiveRoutes?.canonicalUrl("/");
  if (window === window.top && (published || preview)) {
    // The reader can replace the generated entry before the optional import finishes.
    const entry = {
      at: Date.now(),
      page: window.ArchiveRoutes?.displayedPage?.({ document, location }),
    };
    const settings = document.querySelector(".privacy-choice");
    settings?.setAttribute("aria-busy", "true");
    import("./privacy.mjs")
      .then(({ mountPrivacy }) => mountPrivacy({ entry }))
      .catch((error) => {
        console.warn("Analytics choices unavailable", error);
        if (settings) settings.hidden = false;
      })
      .finally(() => settings?.removeAttribute("aria-busy"));
  }
})();
