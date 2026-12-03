(() => {
  const { categories, details, home } = window.FAIndex;
  const kindOf = new Map();
  const counts = {};
  for (const [kind, category] of Object.entries(categories)) {
    counts[kind] = category.ids.length;
    for (const id of category.ids) kindOf.set(id, kind);
  }

  // Fill the original positions even if a visitor opens categories in a different order.
  const catalog = new Array(kindOf.size);
  const index = new Map(home.map((row) => [row.id, row]));
  const records = new Map();
  const loaded = new Set();
  const requests = new Map();

  function load(file, install, priority) {
    if (loaded.has(file)) return null;
    if (!requests.has(file)) {
      const request = fetch("/archive/design/elements/library/routes/" + file, { priority })
        .then((response) => {
          if (!response.ok) throw new Error("This part of the library could not be loaded.");
          return response.json();
        })
        .then((data) => {
          install(data);
          loaded.add(file);
        })
        .finally(() => requests.delete(file));
      requests.set(file, request);
    }
    return requests.get(file);
  }

  function loadCategories(kinds, priority = "auto") {
    const pending = [];
    for (const kind of new Set(kinds)) {
      if (!Object.hasOwn(categories, kind)) continue;
      const request = load(
        categories[kind].file,
        (entries) => {
          for (const [position, row] of entries) {
            catalog[position] = row;
            index.set(row.id, row);
          }
        },
        priority,
      );
      if (request) pending.push(request);
    }
    return pending.length ? Promise.all(pending) : null;
  }

  // A title match is already a valid search result. Offer those links while
  // the full descriptions, Korean search terms and filters are being loaded.
  const titles = new Map(home.map((row) => [row.id, row.title]));
  window.FAIndex.componentTitles.forEach((title, i) =>
    titles.set(categories.component.ids[i], title),
  );
  function loadTitles(priority) {
    return load(
      window.FAIndex.titles,
      (groups) => {
        for (const [kind, names] of Object.entries(groups)) {
          names.forEach((name, i) => titles.set(categories[kind].ids[i], name));
        }
      },
      priority,
    );
  }

  function titleMatches(query, translations = {}) {
    const terms = query.normalize("NFKC").toLowerCase().trim().split(/\s+/);
    const aliases = terms.map((term) =>
      Object.keys(translations).filter((word) => translations[word].includes(term)),
    );
    const matches = [];
    for (const [id, title] of titles) {
      const text = (id + " " + title).normalize("NFKC").toLowerCase();
      if (
        terms.every(
          (term, i) =>
            text.includes(term) || aliases[i].some((word) => id.split("-").includes(word)),
        )
      ) {
        matches.push({ id, title });
      }
      if (matches.length === 8) break;
    }
    return matches;
  }

  let paletteRequest;
  function loadPaletteTools() {
    if (window.FAPaletteTools) return null;
    if (!paletteRequest) {
      paletteRequest = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "/archive/design/elements/palette-tools.js?v=library-2";
        script.onload = () => {
          script.remove();
          if (window.FAPaletteTools) resolve();
          else reject(new Error("The palette tools could not be opened."));
        };
        script.onerror = () => {
          script.remove();
          reject(new Error("The palette tools could not be loaded."));
        };
        document.head.append(script);
      }).finally(() => {
        paletteRequest = undefined;
      });
    }
    return paletteRequest;
  }

  function related(row) {
    const ids = [row.relatedAsset];
    for (const example of row.directory?.examples || []) ids.push(example.asset);
    return loadCategories(
      ids.filter((id) => kindOf.has(id) && !index.has(id)).map((id) => kindOf.get(id)),
    );
  }

  function prepare(route, saved, families) {
    const { view, id } = route;
    if (view === "palettes" && (id === "create" || id === "convert")) return loadPaletteTools();
    if (view === "asset") {
      if (Object.hasOwn(details, id)) {
        return load(
          details[id],
          (item) => {
            index.set(item.row.id, item.row);
            records.set(item.row.id, item.records);
          },
          "high",
        );
      }
      return index.has(id) ? null : loadCategories([kindOf.get(id)]);
    }
    if (view === "saved") return loadCategories([...saved].map((item) => kindOf.get(item)));
    if (view === "browse") {
      return loadCategories(
        id ? (Object.hasOwn(families, id) ? families[id] : [id]) : Object.keys(categories),
      );
    }
    return null;
  }

  window.DesignCatalogData = {
    catalog,
    index,
    counts,
    records,
    has: (id) => kindOf.has(id),
    prepare,
    related,
    title: (id) => titles.get(id),
    loadTitles,
    titleMatches,
  };
})();
