const { ICONS, glyphFor, renderIcon } = window.AppIcons;

function archiveListView() {
  return document.getElementById("archive-list-view");
}

function archiveDetailView() {
  return document.getElementById("archive-detail-view");
}

function archiveFooterPanel() {
  return document.getElementById("archive-footer-panel");
}

function archiveFooter() {
  return document.querySelector(".archive-footer");
}

function detailNavMount() {
  return document.getElementById("note-detail-nav");
}

function detailTitle() {
  return document.getElementById("note-title");
}

function detailSummary() {
  return document.getElementById("note-summary");
}

function detailPublished() {
  return document.getElementById("note-published");
}

function detailTags() {
  return document.getElementById("note-tags");
}

function detailReferences() {
  return document.getElementById("note-references");
}

function detailContent() {
  return document.getElementById("note-content");
}

function detailOutline() {
  return document.getElementById("note-outline");
}

function detailBreadcrumbs() {
  return document.querySelector(".note-detail__breadcrumbs");
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const readerCopy = (() => {
  let selectingForCopy = false;

  async function writeClipboardText(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const fallback = document.createElement("textarea");
    fallback.value = text;
    fallback.setAttribute("readonly", "");
    fallback.style.position = "fixed";
    fallback.style.top = "0";
    fallback.style.left = "0";
    fallback.style.opacity = "0";
    const previousFocus = document.activeElement;
    document.body.append(fallback);
    selectingForCopy = true;
    try {
      fallback.select();
      if (!document.execCommand("copy")) throw new Error("Copy unavailable");
    } finally {
      selectingForCopy = false;
      fallback.remove();
      previousFocus?.focus({ preventScroll: true });
    }
  }

  const tooltip = document.createElement("div");
  tooltip.id = "note-copy-tooltip";
  tooltip.setAttribute("role", "tooltip");
  tooltip.hidden = true;
  const status = document.getElementById("note-copy-status") || document.createElement("span");
  status.id = "note-copy-status";
  status.className = "sr-only";
  status.setAttribute("role", "status");
  status.setAttribute("aria-atomic", "true");
  document.body.append(tooltip, status);
  let session;

  function placeTooltip(button, message) {
    tooltip.textContent = message;
    tooltip.hidden = false;
    button.setAttribute("aria-describedby", tooltip.id);
    const gap = 6;
    const anchor = button.getBoundingClientRect();
    const { width, height } = tooltip.getBoundingClientRect();
    const centered = anchor.left + (anchor.width - width) / 2;
    const rightLimit = document.documentElement.clientWidth - width - gap;
    const below = anchor.bottom + gap;
    const above = anchor.top - height - gap;
    tooltip.style.left = Math.max(gap, Math.min(centered, rightLimit)) + "px";
    tooltip.style.top =
      (below + height + gap > window.innerHeight && above >= gap ? above : below) + "px";
  }

  function clear() {
    const previous = session?.getNoteText;
    session?.controller.abort();
    session = null;
    return previous;
  }

  function bind(getNoteText) {
    clear();
    session = { controller: new AbortController(), getNoteText };
    const { signal } = session.controller;
    const options = { signal };
    let anchor, hoverTimer, lastAnnouncement;

    function dismiss() {
      clearTimeout(hoverTimer);
      anchor?.removeAttribute("aria-describedby");
      anchor = null;
      tooltip.hidden = true;
      tooltip.textContent = "";
    }
    function claim(button) {
      if (anchor !== button) dismiss();
      clearTimeout(hoverTimer);
      anchor = button;
    }
    window.addEventListener("scroll", dismiss, { capture: true, passive: true, signal });
    window.addEventListener("resize", dismiss, options);
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") dismiss();
      },
      options,
    );
    signal.addEventListener("abort", dismiss);

    function bindButton(button, getText, subject) {
      const label = button.getAttribute("aria-label");
      const icon = button.querySelector(".icon");
      button.removeAttribute("title");
      let message,
        expiry,
        attempt = 0;

      function renderTooltip() {
        if (anchor !== button) return;
        const text = message || (button.matches(":hover, :focus-visible") && label);
        if (text) placeTooltip(button, text);
        else dismiss();
      }
      function reset() {
        clearTimeout(expiry);
        message = "";
        delete button.dataset.copyState;
        icon.textContent = glyphFor(ICONS.actions.copy);
        button.setAttribute("aria-label", label);
        if (lastAnnouncement === button) status.textContent = "";
        renderTooltip();
      }
      button.addEventListener(
        "pointerenter",
        (event) => {
          if (event.pointerType === "touch") return;
          claim(button);
          hoverTimer = setTimeout(renderTooltip, 100);
        },
        options,
      );
      button.addEventListener(
        "pointerleave",
        (event) => {
          if (event.pointerType !== "touch" && anchor === button) dismiss();
        },
        options,
      );
      button.addEventListener(
        "focus",
        () => {
          if (button.matches(":focus-visible")) {
            claim(button);
            renderTooltip();
          }
        },
        options,
      );
      button.addEventListener(
        "blur",
        () => {
          // Selecting the fallback textarea briefly moves focus away from the button.
          if (anchor === button && !selectingForCopy) dismiss();
        },
        options,
      );
      button.addEventListener(
        "click",
        async () => {
          claim(button);
          const current = ++attempt;
          let copied;
          try {
            await writeClipboardText(getText());
            copied = true;
          } catch {
            copied = false;
          }
          if (signal.aborted || current !== attempt) return;
          clearTimeout(expiry);
          message = copied ? "Copied!" : "Copy failed. Select the text and copy it manually.";
          const glyph = glyphFor(copied ? ICONS.actions.checked : ICONS.actions.copy);
          if (icon.textContent !== glyph) icon.textContent = glyph;
          button.dataset.copyState = copied ? "copied" : "error";
          button.setAttribute("aria-label", copied ? subject + " copied" : label);
          lastAnnouncement = button;
          status.textContent = copied ? subject + " copied to clipboard." : message;
          renderTooltip();
          // The result has its own deadline even when its tooltip has been dismissed.
          expiry = setTimeout(reset, copied ? 2000 : 5000);
        },
        options,
      );
      signal.addEventListener("abort", reset);
    }
    bindButton(document.querySelector('[data-note-action="copy"]'), getNoteText, "Note");
    for (const button of document.querySelectorAll("#note-content .code-copy")) {
      bindButton(button, () => button.closest("figure").querySelector("code").textContent, "Code");
    }
  }
  return { bind, clear };
})();

const scrollableBlocks = new ResizeObserver((entries) => {
  const blocks = new Set(
    entries.map(({ target }) => (target.matches("table") ? target.parentElement : target)),
  );
  for (const target of blocks) {
    const overflow = target.scrollWidth > target.clientWidth + 1;
    const table = target.firstElementChild;
    if (table?.matches("table")) {
      const key = table.querySelector("tbody > tr > th[scope=row]:first-child");
      // Keep the row name in view only when it leaves room to read the other columns.
      target.toggleAttribute(
        "data-pin-row-header",
        overflow && key && key.offsetWidth <= target.clientWidth / 4,
      );
    }
    if (overflow) {
      target.tabIndex = 0;
      target.setAttribute("role", "region");
      target.setAttribute(
        "aria-label",
        target.matches("pre") ? "Scrollable code" : "Scrollable table",
      );
    } else {
      target.removeAttribute("tabindex");
      target.removeAttribute("role");
      target.removeAttribute("aria-label");
    }
  }
});

async function highlightCodeBlock(block) {
  const language = block.dataset.codeLanguage;
  const source = block.textContent;
  if (!language || !source) return;
  try {
    const { highlightSource } = await import("./code-syntax.mjs");
    const html = await highlightSource(source, language);
    // Navigating to another note replaces the entire body while the grammar may still be loading.
    if (html !== null && block.isConnected) block.innerHTML = html;
  } catch (error) {
    console.warn("Unable to highlight code", language, error);
  }
}

// Compare parsed nodes so entity encoding and attribute order in generated HTML
// don't discard a reader's selection or keyboard focus on a matching page.
function updateReaderContent(mount, html) {
  const next = mount.cloneNode(false);
  next.innerHTML = html;
  if (!mount.isEqualNode(next)) mount.replaceChildren(...next.childNodes);
}

function renderBody(html, sameArticle = false) {
  const content = detailContent();
  scrollableBlocks.disconnect();
  if (sameArticle) updateReaderContent(content, html);
  else content.innerHTML = html;
  content.querySelectorAll("code[data-code-language]").forEach(highlightCodeBlock);
  content
    .querySelectorAll(".note-detail__code, .note-detail__table-wrap, .note-detail__table")
    .forEach((block) => scrollableBlocks.observe(block));
}

// Keep the mounted article (including its event handlers) available for recovery.
// Only the small fields supplied by the index change before Markdown arrives.
function previewNote(note, viewMode, origin) {
  const article = archiveDetailView();
  const list = archiveListView();
  const back = document.getElementById("reader-back");
  const content = detailContent();
  const readable = article.dataset.noteId === String(note.id) && content.hasChildNodes();
  if (readable && !article.hidden) return null;

  // An old clipboard promise must not announce success under a new title.
  const previousCopy = readerCopy.clear();
  const previous = [
    detailTitle(),
    detailSummary(),
    detailPublished(),
    detailTags(),
    detailBreadcrumbs(),
  ].map((field) => ({ field, children: [...field.childNodes], lang: field.lang }));
  const previousBack = { href: back.href, text: back.lastElementChild.textContent };
  const fromList = !list.hidden;
  const footerHidden = archiveFooter().hidden;
  const scroll = window.scrollY;
  list.hidden = true;
  archiveFooter().hidden = true;
  article.hidden = false;
  article.setAttribute("aria-busy", "true");
  content.hidden = !readable;
  back.href = origin?.path || window.ArchiveRoutes.buildArchiveHomePath();
  back.lastElementChild.textContent = origin?.label || "All notes";
  detailTags().replaceChildren();
  window.NoteDetailRenderer.renderReaderMetadata(document, note, viewMode);
  detailBreadcrumbs().innerHTML = window.NoteDetailRenderer.noteBreadcrumbMarkup(note);

  // Cached Notes pages can predate the reader's live region.
  const readingStatus = document.getElementById("note-reading-status");
  let placeholder, timer;
  if (!readable) {
    timer = window.NoteListLoading?.afterDelay(() => {
      placeholder = document.createElement("div");
      placeholder.className = "note-placeholders note-placeholder note-paragraph";
      placeholder.setAttribute("aria-hidden", "true");
      placeholder.innerHTML = "<i></i><i></i><i></i>";
      content.after(placeholder);
      if (readingStatus) readingStatus.textContent = `Opening “${note.title}”…`;
    });
  }

  return function finish(committed) {
    clearTimeout(timer);
    placeholder?.remove();
    if (readingStatus) readingStatus.textContent = "";
    article.removeAttribute("aria-busy");
    content.hidden = false;
    if (committed) return;
    for (const { field, children, lang } of previous) {
      field.replaceChildren(...children);
      field.lang = lang;
    }
    back.href = previousBack.href;
    back.lastElementChild.textContent = previousBack.text;
    article.hidden = fromList;
    list.hidden = !fromList;
    archiveFooter().hidden = footerHidden;
    if (previousCopy) readerCopy.bind(previousCopy);
    window.scrollTo({ top: scroll, behavior: "instant" });
  };
}

function setArchiveMode(mode) {
  const showDetail = mode === "detail";
  document.getElementById("archive-load-status").hidden = true;

  archiveListView().hidden = mode !== "list";
  archiveDetailView().hidden = !showDetail;
  if (mode === "unavailable") archiveFooter().hidden = true;
  if (showDetail) document.querySelector(".all-notes")?.removeAttribute("aria-current");
  else {
    readerCopy.clear();
    clearTimeout(referenceHoverTimer);
  }
}

function renderListFooterPanel() {
  archiveFooter().hidden = false;
  archiveFooter().removeAttribute("inert");
  detailNavMount().innerHTML = "";
  archiveFooterPanel().innerHTML = window.NoteArchiveControls.paginationMarkup();
}

function renderDetailFooterPanel(previousNote, nextNote, onNavigate) {
  archiveFooter().hidden = true;
  const navigation = detailNavMount();
  updateReaderContent(
    navigation,
    window.NoteDetailRenderer.noteNavigationMarkup(previousNote, nextNote),
  );

  archiveFooterPanel().innerHTML = "";

  navigation.onclick = (event) => {
    const link = event.target.closest("[data-note-nav]");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(Number.parseInt(link.dataset.noteNav, 10), link);
  };
}

const outlineDesktop = matchMedia("(min-width:1190px)");
const outlineDisclosure = document.querySelector(".outline-disclosure");
let referenceHoverTimer;
function renderReferences(references, sameArticle = false) {
  clearTimeout(referenceHoverTimer);
  const mount = detailReferences();
  const expanded = sameArticle && mount.querySelector("details")?.open;
  const focused =
    sameArticle && mount.contains(document.activeElement) ? document.activeElement : null;
  mount.replaceChildren();
  if (!references.length) {
    mount.textContent = "No references";
    return;
  }
  const links = references.map((url) => {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.className = "note-detail__reference-link";
    link.title = url;
    link.textContent = window.NoteDetailRenderer.shortenReference(url, references.length === 1);
    return link;
  });
  if (links.length === 1) {
    mount.append(links[0]);
    if (focused) links[0].focus({ preventScroll: true });
    return;
  }
  const details = document.createElement("details");
  details.className = "reference-picker";
  const label = document.createElement("summary");
  const count = document.createElement("span");
  count.textContent = `${links.length} sources`;
  label.append(count);
  label.insertAdjacentHTML("beforeend", renderIcon(ICONS.navigation.expand));
  const list = document.createElement("ul");
  for (const link of links) {
    const item = document.createElement("li");
    item.append(link);
    list.append(item);
  }
  details.append(label, list);
  details.open = Boolean(expanded);
  mount.append(details);
  if (focused)
    (links.find((link) => link.href === focused.href) || label).focus({ preventScroll: true });
  let preview = false;
  const cancelHover = () => clearTimeout(referenceHoverTimer);
  details.addEventListener("pointerenter", cancelHover);
  label.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch" || !matchMedia("(any-hover: hover)").matches || details.open)
      return;
    cancelHover();
    referenceHoverTimer = setTimeout(() => {
      preview = true;
      details.open = true;
    }, 110);
  });
  details.addEventListener("pointerleave", () => {
    cancelHover();
    if (preview && !details.contains(document.activeElement))
      referenceHoverTimer = setTimeout(() => {
        details.open = false;
      }, 200);
  });
  label.addEventListener("click", (event) => {
    cancelHover();
    // A pointer click keeps an already previewed list open. Keyboard activation
    // and touch use the native disclosure toggle.
    if (event.detail && preview && details.open) event.preventDefault();
    preview = false;
  });
  details.addEventListener("focusin", cancelHover);
  details.addEventListener("focusout", (event) => {
    if (!details.contains(event.relatedTarget)) {
      cancelHover();
      details.open = false;
    }
  });
  details.addEventListener("toggle", () => {
    if (!details.open) preview = false;
  });
}
function dismissReaderDisclosure(event) {
  const keyboard = event.type === "keydown";
  if (keyboard && event.key !== "Escape") return;
  if (keyboard || !detailReferences().contains(event.target)) clearTimeout(referenceHoverTimer);
  for (const disclosure of [
    detailReferences().querySelector("details[open]"),
    !outlineDesktop.matches && outlineDisclosure.open && outlineDisclosure,
  ]) {
    if (!disclosure || (!keyboard && disclosure.contains(event.target))) continue;
    const focused = disclosure.contains(document.activeElement);
    disclosure.open = false;
    if (keyboard && focused) disclosure.querySelector("summary").focus({ preventScroll: true });
  }
}
document.addEventListener("click", dismissReaderDisclosure);
document.addEventListener("keydown", dismissReaderDisclosure);
outlineDisclosure.addEventListener("focusout", (event) => {
  if (!outlineDesktop.matches && !outlineDisclosure.contains(event.relatedTarget)) {
    outlineDisclosure.open = false;
  }
});
let outlineTargets = [];
let outlineFrame = 0;
let outlineJump = null;
function markOutline() {
  outlineFrame = 0;
  if (archiveDetailView().hidden || !outlineTargets.length) return;
  if (outlineJump) {
    if (Math.abs(window.scrollY - outlineJump.top) <= 1) outlineJump.arrived = true;
    else if (outlineJump.arrived) outlineJump = null;
  }
  let current = outlineJump?.target;
  if (!current) {
    const atEnd =
      window.scrollY > 0 &&
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    const top = document.querySelector(".topbar").getBoundingClientRect().bottom + 24;
    current = atEnd ? outlineTargets.at(-1) : outlineTargets[0];
    if (!atEnd) {
      for (const entry of outlineTargets) {
        if (entry.heading.getBoundingClientRect().top > top) break;
        current = entry;
      }
    }
  }
  for (const entry of outlineTargets) {
    if (entry === current) entry.button.setAttribute("aria-current", "location");
    else entry.button.removeAttribute("aria-current");
  }
}
window.addEventListener(
  "scroll",
  () => {
    if (!archiveDetailView().hidden && !outlineFrame)
      outlineFrame = requestAnimationFrame(markOutline);
  },
  { passive: true },
);
window.addEventListener("scrollend", () => {
  // A reader can interrupt a smooth jump before its destination.
  if (outlineJump && Math.abs(window.scrollY - outlineJump.top) > 1) {
    outlineJump = null;
    markOutline();
  }
});
outlineDesktop.addEventListener("change", () => {
  outlineDisclosure.open = outlineDesktop.matches;
  markOutline();
});
function renderOutline(items, sameArticle = false) {
  const { escapeHtml, outlineMarkup } = window.NoteDetailRenderer;
  outlineJump = null;
  const focusedItem = sameArticle
    ? [...detailOutline().children].indexOf(document.activeElement)
    : -1;
  if (!sameArticle) outlineDisclosure.open = outlineDesktop.matches;
  outlineDisclosure.hidden = items.length === 0;
  document.getElementById("outline-count").textContent = String(items.length);
  detailOutline().innerHTML = items
    .map(
      (item) =>
        `<button type="button" lang="${/[가-힣]/.test(item.text) ? "ko" : "en"}" data-note-outline-target="${escapeHtml(item.id)}" data-note-outline-level="${item.level}">${outlineMarkup(item.text)}</button>`,
    )
    .join("");
  if (focusedItem >= 0) {
    outlineDisclosure.open = true;
    detailOutline().children[focusedItem]?.focus({ preventScroll: true });
  }
  outlineTargets = [...detailOutline().querySelectorAll("button")]
    .map((button) => ({
      button,
      heading: document.getElementById(button.dataset.noteOutlineTarget),
    }))
    .filter((entry) => entry.heading);
  // A reader may have linked to the section before its author added a chapter number.
  for (const { heading } of outlineTargets) {
    if (heading.tagName !== "H2" || !/^\d+\.\s/u.test(heading.textContent)) continue;
    const previousId = heading.id.replace(/^\d+-/u, "");
    if (!previousId || document.getElementById(previousId)) continue;
    const anchor = document.createElement("span");
    anchor.id = previousId;
    anchor.append(...heading.childNodes);
    heading.append(anchor);
  }
  markOutline();
}
detailOutline().addEventListener("click", (event) => {
  const button = event.target.closest("[data-note-outline-target]");
  const target = outlineTargets.find((entry) => entry.button === button);
  if (!target) return;
  if (!outlineDesktop.matches) outlineDisclosure.open = false;
  const { heading } = target;
  // Several headings can share the last reachable scroll position.
  const start =
    window.scrollY +
    heading.getBoundingClientRect().top -
    parseFloat(getComputedStyle(heading).scrollMarginTop);
  const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  outlineJump = { target, top: Math.max(0, Math.min(start, max)), arrived: false };
  markOutline();
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
});

function bindBreadcrumbs(onNavigate) {
  detailBreadcrumbs()
    .querySelectorAll("[data-note-breadcrumb]")
    .forEach((link) => {
      link.addEventListener("click", (event) => {
        if (typeof onNavigate !== "function") {
          return;
        }

        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNavigate({
          type: link.dataset.noteBreadcrumb,
          category: link.dataset.category || null,
          collection: link.dataset.collection || null,
        });
      });
    });
}

window.IndexNoteDetail = {
  previewNote,
  renderBody,
  renderListFooterPanel,
  renderDetailFooterPanel,
  renderOutline,
  renderReferences,
  setArchiveMode,
  bindBreadcrumbs,
  bindCopyAction: readerCopy.bind,
  elements: {
    detailTitle,
    detailSummary,
    detailPublished,
    detailTags,
    detailReferences,
    detailContent,
  },
};
