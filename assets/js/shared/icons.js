(function attachAppIcons(global) {
  const ICONS = {
    navigation: {
      library: "left_panel_open",
      close: "close",
      notes: "library_books",
      forward: "arrow_forward",
      back: "arrow_back",
      open: "arrow_outward",
      list: "format_list_bulleted",
      grid: "grid_view",
      expand: "expand_more",
      next: "chevron_right",
      previous: "chevron_left",
      breadcrumb: "chevron_right",
      search: "search",
    },
    actions: {
      play: "play_arrow",
      pause: "pause",
      light: "light_mode",
      dark: "dark_mode",
      checked: "check",
      copy: "content_copy",
      share: "ios_share",
      bookmark: "bookmark",
      more: "more_horiz",
      tags: "sell",
    },
    categories: {
      english: "menu_book",
      technology: "memory",
      fallback: "folder",
    },
  };

  // The shell font maps each character to its Material outline. System fonts show
  // the character itself if the font is delayed or unavailable.
  const glyphs = {
    left_panel_open: "◧",
    close: "×",
    library_books: "▤",
    arrow_forward: "→",
    arrow_back: "←",
    arrow_outward: "↗",
    format_list_bulleted: "≡",
    grid_view: "▦",
    expand_more: "⌄",
    chevron_right: "›",
    chevron_left: "‹",
    search: "⌕",
    play_arrow: "▶",
    pause: "‖",
    light_mode: "☀",
    dark_mode: "☾",
    check: "✓",
    content_copy: "⧉",
    ios_share: "⇧",
    bookmark: "★",
    more_horiz: "…",
    sell: "#",
    menu_book: "▥",
    memory: "▣",
    folder: "▱",
  };

  function glyphFor(name) {
    return Object.hasOwn(glyphs, name) ? glyphs[name] : name;
  }

  function escapeAttribute(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderIcon(name, options = {}) {
    const classes = ["icon", "icon--material", "material-symbols-outlined"];

    if (options.className) {
      classes.push(options.className);
    }

    const attributes = [`class="${classes.join(" ")}"`];

    if (options.decorative !== false) {
      attributes.push('aria-hidden="true"');
    }

    return `<span ${attributes.join(" ")}>${escapeAttribute(glyphFor(name))}</span>`;
  }

  global.AppIcons = {
    ICONS,
    glyphFor,
    renderIcon,
  };
})(window);
