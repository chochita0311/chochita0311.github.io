(() => {
  // Previous shares used a map scope and stored the open specimen inside the query.
  function restoreLibraryLink() {
    const match = /^#\/atlas(?:\/([\w-]+))?(?:\?(.*))?$/.exec(location.hash);
    if (!match) return;
    const scope = match[1] || "all";
    const old = new URLSearchParams(match[2]);
    const filters = new URLSearchParams();
    const q = old.get("q");
    if (q) filters.set("q", q);
    const topic = old.get("topic");
    if (topic) {
      if (scope === "studio") {
        const family = window.formArchiveCatalog.families.find((row) => row.name === topic);
        if (family) filters.set("family", family.id);
      } else if (scope === "palettes") {
        const source = { "Color sets": "studio", "Interface palettes": "uupm" }[topic];
        if (source) filters.set("source", source);
      } else {
        const { routes, labels } = window.FAIndex.topics;
        const key =
          Object.hasOwn(routes, scope) && routes[scope].find((id) => labels[id]?.title === topic);
        if (key) filters.set("topic", key);
      }
    }
    if (old.has("page") && !["studio", "palettes"].includes(scope))
      filters.set("page", old.get("page"));
    let listing = "/browse/" + scope;
    if (["saved", "studio", "palettes"].includes(scope)) listing = "/" + scope;
    else if (scope === "all") listing = filters.size ? "/browse" : "/";
    const suffix = filters.size ? "?" + filters : "";
    let destination = listing + suffix;
    const detail = old.get("open");
    if (detail?.startsWith("/") && !detail.startsWith("//")) {
      const at = detail.indexOf("?");
      const path = at < 0 ? detail : detail.slice(0, at);
      const params = new URLSearchParams(at < 0 ? "" : detail.slice(at + 1));
      if (path.startsWith("/asset/") && !params.has("back")) params.set("back", scope + suffix);
      destination = path + (params.size ? "?" + params : "");
    }
    history.replaceState(history.state, "", "#" + destination);
  }
  restoreLibraryLink();
  window.addEventListener("hashchange", restoreLibraryLink);

  const directory = document.getElementById("directory");
  const marker = document.querySelector(".directory-marker");
  function placeMarker() {
    let row = directory.querySelector('a[aria-current="page"]');
    const closed = row?.closest("details:not([open])");
    if (closed) row = closed.querySelector("summary");
    if (!row?.getClientRects().length) {
      marker.hidden = true;
      return;
    }
    const bounds = row.getBoundingClientRect();
    const y = bounds.top - marker.parentElement.getBoundingClientRect().top;
    marker.style.transform = "translateY(" + Math.round(y) + "px)";
    marker.style.setProperty("--selected-row-height", bounds.height + "px");
    marker.hidden = false;
  }
  new MutationObserver(placeMarker).observe(directory, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["aria-current", "open"],
  });
  new ResizeObserver(placeMarker).observe(directory);

  function sendTheme(frame) {
    frame.contentWindow?.postMessage(
      { type: "form-archive:appearance", dark: document.documentElement.dataset.theme === "dark" },
      "*",
    );
  }
  new MutationObserver(() => {
    document.querySelectorAll("iframe[data-appearance]").forEach(sendTheme);
    document.dispatchEvent(
      new CustomEvent("form-archive:appearance", {
        detail: { dark: document.documentElement.dataset.theme === "dark" },
      }),
    );
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener(
    "load",
    (event) => {
      if (event.target instanceof HTMLIFrameElement && event.target.hasAttribute("data-appearance"))
        sendTheme(event.target);
    },
    true,
  );
})();
