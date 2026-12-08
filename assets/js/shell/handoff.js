(() => {
  // The two Notes URLs share one renderer. Keep navigation inside the mounted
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
      !link.matches(
        ".all-notes, .menu-overview, [data-notes-route], [data-topbar-category], .drawer-routes a, #archive-scope-parent, #reader-back, .browse-notes",
      )
    )
      return;
    const url = new URL(link.href);
    if (
      !["archive-home", "note-list"].includes(window.ArchiveRoutes.parsePathname(url.pathname).type)
    )
      return;
    event.preventDefault();
    window.dispatchEvent(
      new CustomEvent("archive:navigate", {
        detail: {
          category: url.searchParams.get("category"),
          collection: url.searchParams.get("collection"),
          tag: url.searchParams.get("tag"),
          query: url.searchParams.get("q") || "",
          focusResults:
            Boolean(
              link.closest(".empty-actions, .note-card__context, .note-tag, #archive-scope-parent"),
            ) ||
            (event.detail === 0 &&
              Boolean(link.closest(".nav-dropdown, .note-library, .drawer-routes"))),
        },
      }),
    );
  });
})();
