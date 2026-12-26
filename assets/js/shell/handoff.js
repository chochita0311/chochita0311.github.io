(() => {
  // Notes lists and articles share one renderer. Keep navigation inside the mounted
  // shell so the selected rail row and the list settle in the same frame.
  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const link = event.target.closest("a[href]");
    if (!link) return;
    if (document.body.classList.contains("design-page") && link.matches("[data-design-route]")) {
      event.preventDefault();
      if (location.hash) {
        history.pushState(null, "", link.pathname);
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    if (
      !document.getElementById("archive-list-view") ||
      document.querySelector("#archive-list-view[data-prerendered]:not([hidden])") ||
      !link.matches(
        ".all-notes, .menu-overview, [data-notes-route], [data-topbar-category], .drawer-routes a, #archive-scope-parent, #reader-back, .browse-notes",
      )
    )
      return;
    const url = new URL(link.href);
    const route = window.ArchiveRoutes.parseCurrentLocation(url);
    if (!route.noteList) return;
    // Follow the href normally until an initialized Notes controller accepts the route.
    const followLink = window.dispatchEvent(
      new CustomEvent("archive:navigate", {
        cancelable: true,
        detail: {
          ...route,
          focusResults:
            Boolean(
              link.closest(".empty-actions, .note-card__context, .note-tag, #archive-scope-parent"),
            ) ||
            (event.detail === 0 &&
              Boolean(link.closest(".nav-dropdown, .note-library, .drawer-routes"))),
        },
      }),
    );
    if (!followLink) event.preventDefault();
  });
})();
