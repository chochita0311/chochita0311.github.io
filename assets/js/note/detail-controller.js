const { ICONS, renderIcon } = window.AppIcons;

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
  try {
    fallback.select();
    if (!document.execCommand("copy")) throw new Error("Copy unavailable");
  } finally {
    fallback.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

const scrollableBlocks = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    if (target.scrollWidth > target.clientWidth + 1) {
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

function renderBody(html) {
  const content = detailContent();
  scrollableBlocks.disconnect();
  content.innerHTML = html;
  content
    .querySelectorAll(".note-detail__code, .note-detail__table-wrap")
    .forEach((block) => scrollableBlocks.observe(block));
}
detailContent().addEventListener("click", async (event) => {
  const button = event.target.closest(".code-copy");
  if (!button || button.hasAttribute("data-copied")) return;
  const block = button.closest("figure");
  const label = block.querySelector("figcaption > span").textContent;
  try {
    await writeClipboardText(block.querySelector("code").textContent);
    button.setAttribute("data-copied", "");
    button.setAttribute("aria-label", "Copied " + label + " code");
    button.querySelector(".icon").textContent = ICONS.actions.checked;
    window.setTimeout(() => {
      button.removeAttribute("data-copied");
      button.setAttribute("aria-label", "Copy " + label + " code");
      button.querySelector(".icon").textContent = ICONS.actions.copy;
    }, 1500);
  } catch {
    button.setAttribute("aria-label", "Could not copy code");
  }
});

function setArchiveMode(mode) {
  const showDetail = mode === "detail";
  document.getElementById("archive-load-status").hidden = true;

  archiveListView().hidden = showDetail;
  archiveDetailView().hidden = !showDetail;
  if (showDetail) document.querySelector(".all-notes")?.removeAttribute("aria-current");
}

function renderListFooterPanel() {
  archiveFooter().hidden = false;
  detailNavMount().innerHTML = "";
  archiveFooterPanel().innerHTML = `
<div class="archive-page-size" id="archive-page-size-root">
<button aria-controls="archive-page-size-menu" aria-expanded="false" aria-haspopup="menu" aria-label="Archive page size" class="archive-page-size__trigger" id="archive-page-size-trigger" type="button">
<span class="archive-page-size__current" id="archive-page-size-current">10</span> per page
${renderIcon(ICONS.navigation.expand, { className: "archive-page-size__icon" })}
</button>
<div class="archive-page-size__menu" hidden role="menu" aria-label="Notes per page" id="archive-page-size-menu"></div>
</div>
<div class="archive-footer__pagination">
<span class="archive-footer__page" id="archive-page-label"></span>
<div class="pagination-controls">
<button class="pagination-button pagination-button--disabled" id="archive-prev-button" aria-label="Previous page" type="button">
${renderIcon(ICONS.navigation.previous)}
</button>
<button class="pagination-button pagination-button--primary" id="archive-next-button" aria-label="Next page" type="button">
${renderIcon(ICONS.navigation.next)}
</button>
</div>
</div>`;
}

function renderDetailFooterPanel(previousNote, nextNote, onNavigate) {
  archiveFooter().hidden = true;
  const previousMarkup = previousNote
    ? `<a class="note-detail__nav note-detail__nav--previous" href="${window.ArchiveRoutes.buildNoteDetailPath(previousNote.id)}" data-note-nav="${String(previousNote.id)}">
<span class="note-detail__nav-label">Previous</span>
<span class="note-detail__nav-title">${window.NoteDetailRenderer.escapeHtml(previousNote.title)}</span>
</a>`
    : '<div class="note-detail__nav note-detail__nav--previous note-detail__nav--disabled"><span class="note-detail__nav-label">Previous</span><span class="note-detail__nav-title">None</span></div>';
  const nextMarkup = nextNote
    ? `<a class="note-detail__nav note-detail__nav--next" href="${window.ArchiveRoutes.buildNoteDetailPath(nextNote.id)}" data-note-nav="${String(nextNote.id)}">
<span class="note-detail__nav-label">Next</span>
<span class="note-detail__nav-title">${window.NoteDetailRenderer.escapeHtml(nextNote.title)}</span>
</a>`
    : '<div class="note-detail__nav note-detail__nav--next note-detail__nav--disabled"><span class="note-detail__nav-label">Next</span><span class="note-detail__nav-title">None</span></div>';

  detailNavMount().innerHTML = `
${previousMarkup}
${nextMarkup}`;

  archiveFooterPanel().innerHTML = "";

  detailNavMount()
    .querySelectorAll("[data-note-nav]")
    .forEach((link) => {
      link.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNavigate(Number.parseInt(link.dataset.noteNav, 10));
      });
    });
}

const outlineDesktop = matchMedia("(min-width:1190px)");
const outlineDisclosure = document.querySelector(".outline-disclosure");
function renderReferences(references) {
  const mount = detailReferences();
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
    link.textContent =
      references.length === 1 && link.hostname
        ? link.hostname.replace(/^www\./, "")
        : window.NoteDetailRenderer.shortenReference(url);
    return link;
  });
  if (links.length === 1) {
    mount.append(links[0]);
    return;
  }
  const details = document.createElement("details");
  details.className = "reference-picker";
  const label = document.createElement("summary");
  label.append(`${links.length} sources `);
  label.insertAdjacentHTML("beforeend", renderIcon(ICONS.navigation.expand));
  const list = document.createElement("ul");
  for (const link of links) {
    const item = document.createElement("li");
    item.append(link);
    list.append(item);
  }
  details.append(label, list);
  mount.append(details);
}
function dismissReaderDisclosure(event) {
  const keyboard = event.type === "keydown";
  if (keyboard && event.key !== "Escape") return;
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
let outlineTargets = [];
let outlineFrame = 0;
function markOutline() {
  outlineFrame = 0;
  if (archiveDetailView().hidden || !outlineTargets.length) return;
  const top = document.querySelector(".topbar").offsetHeight + 24;
  let current = outlineTargets[0];
  for (const entry of outlineTargets) {
    if (entry.heading.getBoundingClientRect().top > top) break;
    current = entry;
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
outlineDesktop.addEventListener("change", () => {
  outlineDisclosure.open = outlineDesktop.matches;
});
function renderOutline(items) {
  const { escapeHtml, summaryMarkup } = window.NoteDetailRenderer;
  outlineDisclosure.open = outlineDesktop.matches;
  outlineDisclosure.hidden = items.length === 0;
  document.getElementById("outline-count").textContent = String(items.length);
  detailOutline().innerHTML = items
    .map(
      (item) =>
        `<button type="button" data-note-outline-target="${escapeHtml(item.id)}" data-note-outline-level="${item.level}">${summaryMarkup(item.text)}</button>`,
    )
    .join("");
  outlineTargets = [...detailOutline().querySelectorAll("button")]
    .map((button) => ({
      button,
      heading: document.getElementById(button.dataset.noteOutlineTarget),
    }))
    .filter((entry) => entry.heading);
  markOutline();
}
detailOutline().addEventListener("click", (event) => {
  const button = event.target.closest("[data-note-outline-target]");
  const heading = button && document.getElementById(button.dataset.noteOutlineTarget);
  if (!heading) return;
  if (!outlineDesktop.matches) outlineDisclosure.open = false;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
});

function updateBreadcrumbs(path) {
  const segments = path.split("/");
  const category = segments[1] || "Notes";
  const collection = segments[2] || "Notes";
  const categoryHref = window.ArchiveRoutes.buildCategoryPath(category);
  const collectionHref = window.ArchiveRoutes.buildCollectionPath(category, collection);

  detailBreadcrumbs().innerHTML = `
<span class="note-detail__breadcrumb-rule" aria-hidden="true"></span>
<a href="${categoryHref}" data-note-breadcrumb="category" data-category="${window.NoteDetailRenderer.escapeHtml(category)}">${window.NoteDetailRenderer.escapeHtml(category)}</a>
${renderIcon(ICONS.navigation.breadcrumb)}
<a href="${collectionHref}" data-note-breadcrumb="collection" data-category="${window.NoteDetailRenderer.escapeHtml(category)}" data-collection="${window.NoteDetailRenderer.escapeHtml(collection)}">${window.NoteDetailRenderer.escapeHtml(window.ArchiveTaxonomy.displayName(collection))}</a>`;
}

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

let copyResetTimer;
function bindCopyAction(getText) {
  const button = document.querySelector('[data-note-action="copy"]');
  const icon = button.querySelector(".icon");
  function reset() {
    window.clearTimeout(copyResetTimer);
    button.dataset.copyState = "idle";
    button.setAttribute("aria-label", "Copy note body");
    icon.textContent = ICONS.actions.copy;
  }
  reset();
  button.onblur = button.onmouseleave = reset;
  button.onclick = async function copy() {
    reset();
    try {
      await writeClipboardText(getText());
      if (button.onclick !== copy) return;
      button.dataset.copyState = "copied";
      button.setAttribute("aria-label", "Copied note body");
      icon.textContent = ICONS.actions.checked;
    } catch {
      if (button.onclick !== copy) return;
      button.setAttribute("aria-label", "Could not copy note body");
    }
    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(reset, 1500);
  };
}

window.IndexNoteDetail = {
  renderBody,
  renderListFooterPanel,
  renderDetailFooterPanel,
  renderOutline,
  renderReferences,
  setArchiveMode,
  updateBreadcrumbs,
  bindBreadcrumbs,
  bindCopyAction,
  elements: {
    detailTitle,
    detailSummary,
    detailPublished,
    detailTags,
    detailReferences,
    detailContent,
  },
};
