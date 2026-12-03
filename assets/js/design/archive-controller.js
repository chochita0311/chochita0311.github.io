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
  const content = document.getElementById("content");
  window.updateDesignDirectory = function (html) {
    const focused = document.activeElement;
    let selector;
    if (directory.contains(focused)) {
      if (focused.dataset.nav) selector = '[data-nav="' + CSS.escape(focused.dataset.nav) + '"]';
      else if (focused.matches("summary")) {
        selector =
          '[data-section="' + CSS.escape(focused.parentElement.dataset.section) + '"] > summary';
      }
    }
    directory.innerHTML = html;
    if (selector) directory.querySelector(selector)?.focus({ preventScroll: true });
  };
  const search = document.querySelector("#search");
  function warmTitles() {
    window.DesignCatalogData?.loadTitles("low")?.catch(() => {});
  }
  search.addEventListener("focus", warmTitles);

  // The small title list can service the next search without competing with
  // the selected example for the full catalog.
  function homePreviewReady(event) {
    if (event.data?.type !== "form-archive:detail-ready") return;
    const frame = content.querySelector('.specimen-sheet [data-sample="component-switch"] iframe');
    if (!frame || event.source !== frame.contentWindow) return;
    window.removeEventListener("message", homePreviewReady);
    if (!document.hidden && !navigator.connection?.saveData) warmTitles();
  }
  window.addEventListener("message", homePreviewReady);

  function showSearchLinks(query, route, translations) {
    const list = document.createElement("nav");
    list.className = "name-directory";
    list.setAttribute("aria-label", "Matching titles");
    content.append(list);
    const back = new URLSearchParams({ back: "all?" + route.params });
    function update() {
      if (!list.isConnected || list.contains(document.activeElement)) return;
      const links = window.DesignCatalogData.titleMatches(query, translations).map(
        ({ id, title }) => {
          const link = document.createElement("a");
          link.href = "#/asset/" + encodeURIComponent(id) + "?" + back;
          link.textContent = title;
          const row = document.createElement("div");
          row.className = "asset-card-info";
          row.append(link);
          return row;
        },
      );
      list.replaceChildren(...links);
    }
    update();
    window.DesignCatalogData.loadTitles("high")
      ?.then(update)
      .catch(() => {});
    return list;
  }

  let tileObserver;
  window.observeDesignTiles = function (loadTile) {
    tileObserver?.disconnect();
    const tiles = content.querySelectorAll("[data-thumb]");
    if (!tiles.length) return;
    tileObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.isConnected) {
            observer.unobserve(entry.target);
            loadTile(entry.target);
          }
        }
      },
      { rootMargin: "160px" },
    );
    tiles.forEach((tile) => tileObserver.observe(tile));
  };

  let renderNumber = 0;
  window.beginDesignRoute = function () {
    tileObserver?.disconnect();
    renderNumber++;
    content.removeAttribute("aria-busy");
  };
  window.renderDesignCollection = function (
    route,
    saved,
    families,
    show,
    navigation,
    translations,
  ) {
    const number = ++renderNumber;
    const isCurrent = () => number === renderNumber;
    const target = location.hash;
    const query = route.params.get("q")?.trim();
    const globalSearch = route.view === "browse" && !route.id && query && route.params.size === 1;
    let quickLinks;
    let rendering = false;
    const pending = window.DesignCatalogData.prepare(route, saved, families);

    function render() {
      if (!isCurrent() || target !== location.hash) return;
      rendering = true;
      content.removeAttribute("aria-busy");
      const focusedLink = quickLinks?.contains(document.activeElement) && document.activeElement;
      const result = show(isCurrent);
      if (focusedLink) {
        const match = [...content.querySelectorAll("a[href]")].find(
          (a) => a.href === focusedLink.href && a.tabIndex >= 0,
        );
        if (match) match.focus({ preventScroll: true });
        else {
          // A title match may lie beyond the first page of the full-text results.
          content.prepend(focusedLink);
          focusedLink.focus({ preventScroll: true });
          focusedLink.addEventListener("blur", () => focusedLink.remove(), { once: true });
        }
      }
      const heading = content.querySelector("h1");
      if (heading) document.title = heading.textContent + " · Chocheetah";
      return result;
    }

    function showError(error) {
      // A live asset may normalize its own invalid example URL before a later
      // resource fails. The render still owns recovery for that selection.
      if (!isCurrent() || (!rendering && target !== location.hash)) return;
      content.removeAttribute("aria-busy");
      const message = document.createElement("p");
      message.setAttribute("role", "alert");
      message.textContent = error.message;
      const retry = document.createElement("button");
      retry.className = "text-action";
      retry.textContent = "Try again";
      retry.onclick = () => window.renderRoute();
      content.replaceChildren(message, retry);
    }

    if (pending) {
      if (!directory.firstElementChild) navigation("browse", "Design library");
      const status = document.createElement("p");
      status.setAttribute("role", "status");
      const title = window.DesignCatalogData.index.get(route.id)?.title;
      status.textContent =
        route.view === "asset"
          ? "Opening " + (title || "item") + "…"
          : route.view === "palettes"
            ? "Opening palette tools…"
            : globalSearch
              ? "Loading all search results…"
              : "Loading items…";
      content.replaceChildren(status);
      if (globalSearch) quickLinks = showSearchLinks(query, route, translations);
      else content.setAttribute("aria-busy", "true");
      pending.then(render).catch(showError);
    } else {
      try {
        Promise.resolve(render()).catch(showError);
      } catch (error) {
        showError(error);
      }
    }
  };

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
