(() => {
  const key = "chocheetah:appearance";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const preference = (value) => (value === "light" || value === "dark" ? value : null);
  let selected = null;
  try {
    selected = preference(localStorage.getItem(key));
  } catch {
    /* Storage is optional. */
  }

  function apply() {
    const theme = selected || (system.matches ? "dark" : "light");
    let anchor;
    let before;
    if (document.documentElement.dataset.theme !== theme && window.scrollY > 0) {
      const top = document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0;
      anchor = [
        ...document.querySelectorAll(
          "#archive-list-view:not([hidden]) .note-card, #archive-detail-view:not([hidden]) .note-detail__section",
        ),
      ].find((element) => element.getBoundingClientRect().bottom > top);
      before = anchor?.getBoundingClientRect().top;
    }
    document.documentElement.dataset.theme = theme;
    if (anchor)
      window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: "instant" });
    document.querySelectorAll("button[data-appearance]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.appearance === theme));
    });
  }
  apply();
  // A static header can paint while its deferred menu scripts are still in flight.
  // Keep only the last activation, and cancel it on dismissal or a different action.
  if (document.currentScript?.hasAttribute("data-static-menus")) {
    let pending;
    function remember(event) {
      cancel();
      const control = event.target.closest(
        ".library-trigger, .mobile-search, #topbar-collections-toggle",
      );
      if (!control || control.hasAttribute("data-ready")) return;
      pending = control;
      pending.setAttribute("data-open-on-ready", "");
    }
    function cancel() {
      pending?.removeAttribute("data-open-on-ready");
      pending = null;
    }
    document.addEventListener("click", remember, true);
    document.addEventListener("keydown", cancel);
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        document.removeEventListener("click", remember, true);
        document.removeEventListener("keydown", cancel);
        cancel();
      },
      { once: true },
    );
  }
  document.addEventListener("DOMContentLoaded", apply, { once: true });
  system.addEventListener("change", apply);
  window.addEventListener("pageshow", apply);
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      selected = preference(event.newValue);
      apply();
    }
  });
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-appearance]");
    if (!button) return;
    selected = preference(button.dataset.appearance);
    apply();
    try {
      localStorage.setItem(key, selected);
    } catch {
      /* Keep this page's selection. */
    }
  });
})();
