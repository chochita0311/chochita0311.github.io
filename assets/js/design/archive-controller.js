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
  window.bindDesignSearchInput = function (field, apply) {
    let initialValue;
    let commitTimer;
    field.addEventListener("compositionstart", () => {
      clearTimeout(commitTimer);
      field.dataset.composing = "";
      initialValue = field.value;
    });
    field.addEventListener("compositionend", () => {
      delete field.dataset.composing;
      // Some input methods send their last input before compositionend, others after it.
      if (field.value !== initialValue) commitTimer = setTimeout(apply, 0);
    });
    field.addEventListener("input", (event) => {
      if (event.isComposing || field.hasAttribute("data-composing")) return;
      clearTimeout(commitTimer);
      apply();
    });
  };

  content.addEventListener("click", (event) => {
    if (!event.target.closest("[data-edit-design-search]")) return;
    event.stopPropagation();
    if (!search.getClientRects().length) document.querySelector(".mobile-search").click();
    search.focus();
    search.select();
  });

  window.designEmptyResults = function (route, escapeHtml, savedCount) {
    const params = new URLSearchParams(route.params);
    const query = params.get("q")?.trim();
    const area = route.view || (params.has("family") ? "studio" : "browse");
    const base = "#/" + area + (route.id ? "/" + encodeURIComponent(route.id) : "");
    const unusedSaved = area === "saved" && !savedCount;
    params.delete("q");
    params.delete("page");
    const scope = base + (params.size ? "?" + params : "");
    const filtered = [...params.keys()].some((key) => !["view", "display"].includes(key));
    const narrow = area !== "browse" || route.id || filtered;
    const link = (href, label) => `<a class="browse-notes" href="${escapeHtml(href)}">${label}</a>`;
    let title, hint, actions;
    if (unusedSaved) {
      title = "No saved items yet";
      hint = "Use the bookmark on a design you want to return to. It will appear here.";
      actions = link("#/browse", "Browse all items");
    } else if (query) {
      title = `No results for “${query}”`;
      hint = "Try a shorter name or a broader search term.";
      const adjust = narrow
        ? link("#/browse?" + new URLSearchParams({ q: query }), "Search all items")
        : '<button type="button" class="browse-notes" data-edit-design-search>Edit search</button>';
      actions = adjust + link(scope, "Clear search");
    } else {
      title = "No matching items";
      hint = "Try another collection or widen the filters to see more items.";
      actions = filtered ? link(base, "Clear filters") : link("#/browse", "Browse all items");
    }
    const icons = window.AppIcons;
    const symbol = unusedSaved ? icons.ICONS.actions.bookmark : icons.ICONS.navigation.search;
    return `<section class="catalog-empty" aria-labelledby="catalog-empty-title">
      ${icons.renderIcon(symbol)}
      <div><h2 id="catalog-empty-title" aria-live="polite">${escapeHtml(title)}</h2>
      <p>${hint}</p><div class="empty-actions">${actions}</div></div></section>`;
  };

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

  function showSearchLinks(query, route, translations, stillPending) {
    const list = document.createElement("nav");
    list.className = "name-directory";
    list.setAttribute("aria-label", "Matching titles");
    const back = new URLSearchParams({ back: "all?" + route.params });
    function update() {
      if (!stillPending() || list.contains(document.activeElement)) return;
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
      if (links.length) {
        list.replaceChildren(...links);
        if (!list.isConnected) content.replaceChildren(list);
      }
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
  const status = document.getElementById("design-route-status") || document.createElement("p");
  if (!status.isConnected) {
    status.className = "design-route-status sr-only";
    status.setAttribute("role", "status");
    content.before(status);
  }
  let waitTimer;
  let previewTimer;
  let waitingPreview;
  let heldContent = [];

  function finishWait(announce = false) {
    clearTimeout(waitTimer);
    clearTimeout(previewTimer);
    waitingPreview = null;
    const wasVisible =
      !status.classList.contains("sr-only") && Number(getComputedStyle(status).opacity) > 0;
    status.classList.add("sr-only");
    status.removeAttribute("data-entry");
    status.textContent =
      announce && wasVisible
        ? (content.querySelector("h1")?.textContent || "View") + " ready."
        : "";
    for (const element of heldContent) element.inert = false;
    heldContent = [];
    content.removeAttribute("aria-busy");
  }

  window.addEventListener("message", (event) => {
    if (event.data?.type !== "form-archive:detail-ready") return;
    const frame = content.querySelector("#official-preview > iframe");
    if (!frame || event.source !== frame.contentWindow) return;
    frame.dataset.prepared = "";
    if (frame === waitingPreview) finishWait(true);
  });

  window.beginDesignRoute = function () {
    tileObserver?.disconnect();
    const number = ++renderNumber;
    if (status.hasAttribute("data-entry")) {
      // The initial document and its first async route share one continuous wait.
      queueMicrotask(() => {
        if (renderNumber === number) finishWait(true);
      });
    } else finishWait();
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
    const waitsForRender = route.view === "stories" || route.view === "asset";
    if (pending && !directory.firstElementChild)
      navigation(route.view === "browse" ? route.id || "browse" : "");
    if (pending || waitsForRender) {
      const links = [...directory.querySelectorAll("a[data-nav]")];
      const destination =
        links.find((link) => link.hash === target) ||
        links.find((link) => link.hash === target.split("?")[0]);
      const name =
        window.DesignCatalogData.title(route.id) ||
        destination?.querySelector("span")?.textContent ||
        { asset: "item", stories: "Storybook", palettes: "palette tools" }[route.view] ||
        "collection";
      if (pending && destination && !destination.hasAttribute("aria-current"))
        navigation(destination.dataset.nav);
      const label = globalSearch ? "Loading all search results…" : "Opening " + name + "…";
      function showWait() {
        if (!isCurrent()) return;
        status.textContent = label;
        status.classList.remove("sr-only");
      }
      if (status.hasAttribute("data-entry")) showWait();
      else waitTimer = setTimeout(showWait, 180);
    }

    function render() {
      if (!isCurrent() || target !== location.hash) return;
      rendering = true;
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
      if (waitsForRender && result)
        return Promise.resolve(result).then(() => {
          if (!isCurrent()) return;
          const frame =
            route.view === "asset" &&
            content.querySelector("#official-preview > iframe:not([data-prepared])");
          if (!frame) {
            finishWait(true);
            return;
          }
          // The controls are usable while the first interactive frame finishes painting.
          content.removeAttribute("aria-busy");
          waitingPreview = frame;
          previewTimer = setTimeout(() => {
            if (frame === waitingPreview) status.textContent = "Waiting for the preview…";
          }, 5000);
        });
      finishWait(true);
      return result;
    }

    function showError(error) {
      // A live asset may normalize its own invalid example URL before a later
      // resource fails. The render still owns recovery for that selection.
      if (!isCurrent() || (!rendering && target !== location.hash)) return;
      finishWait();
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
      content.setAttribute("aria-busy", "true");
      // Retain the last view until there are real matches or a definitive result.
      for (const element of content.children) {
        if (!element.inert) {
          heldContent.push(element);
          element.inert = true;
        }
      }
      if (globalSearch)
        quickLinks = showSearchLinks(query, route, translations, () => isCurrent() && !rendering);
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
    if (frame.matches('.official-frame > iframe[src*="#p=loading&"]')) {
      const preview = frame.contentDocument;
      if (preview && preview.URL !== "about:blank") {
        preview.documentElement.style.backgroundColor = getComputedStyle(
          document.documentElement,
        ).getPropertyValue("--page-background");
        frame.dataset.canvasReady = "";
      }
    }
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
