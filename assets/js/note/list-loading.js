(() => {
  if (
    !window.NoteListPreview ||
    !window.NoteArchiveListRenderer ||
    !window.NoteArchiveControls ||
    !window.ArchiveTaxonomy
  )
    return;
  const view = document.getElementById("archive-list-view");
  const list = document.getElementById("archive-note-list");
  const input = document.getElementById("archive-search-input");
  const tools = view.querySelector(".archive-hero__controls");
  const { afterDelay, draw, placeholders, preview, entry } = window.NoteListPreview;
  let pending = preview;

  function start(selection) {
    const { collection, searchQuery, activeTag, viewMode, pageSize } = selection;
    // Chained index loads and edits to an in-flight search share one visible wait.
    if (!pending) {
      const since = Number(view.dataset.entryStart ?? performance.now());
      pending = { timer: afterDelay(() => draw(pending), since) };
    }
    pending.announcement = searchQuery ? "Searching notes…" : "Loading notes…";
    window.NoteArchiveListRenderer.showScope(
      selection,
      undefined,
      placeholders.isConnected ? pending.announcement : "",
    );
    document.getElementById("archive-tag-label").textContent = activeTag
      ? window.ArchiveTaxonomy.displayName(activeTag)
      : "Tags";
    if (pending.mode === viewMode && pending.size === pageSize && pending.context === !collection)
      return;
    pending.context = !collection;
    pending.mode = viewMode;
    pending.size = pageSize;
    if (placeholders.isConnected) draw(pending);
    document.getElementById("archive-page-size-current").textContent = String(pageSize);
    window.NoteArchiveControls.markViewButtons(
      view.querySelectorAll("[data-archive-view]"),
      viewMode,
    );
    window.NoteArchiveListRenderer.setListWaiting(true);
  }

  function finish() {
    if (pending) {
      clearTimeout(pending.timer);
      pending = null;
      placeholders.remove();
    }
    window.NoteArchiveListRenderer.setListWaiting(false);
  }

  // Deferred scripts have either run or failed by DOMContentLoaded. A slow index
  // is different: the controller has taken ownership and will settle that request.
  function missingController() {
    input.removeEventListener("input", previewInput);
    const differentPage = Boolean(pending);
    finish();
    if (!differentPage) return;
    tools.hidden = true;
    const retry = document.createElement("a");
    retry.className = "browse-notes";
    retry.href = location.href;
    retry.textContent = "Try again";
    const message = document.createElement("p");
    message.setAttribute("role", "alert");
    message.append("The note library could not be loaded. ", retry);
    list.replaceChildren(message);
  }

  function previewInput(event) {
    if (event.isComposing) return;
    const searchQuery = input.value.trim();
    if (!pending && !searchQuery) return;
    start({ ...entry, searchQuery });
  }

  if (!view.hidden) {
    window.NoteListPreview.stopInput();
    if (pending) window.NoteArchiveListRenderer.setListWaiting(true);
    // An edit made while the scripts loaded takes precedence over the URL.
    if (pending || input.value.trim()) start({ ...entry, searchQuery: input.value.trim() });
    else view.removeAttribute("data-entry-start");
    input.addEventListener("input", previewInput);
    window.addEventListener("DOMContentLoaded", missingController, { once: true });
  }
  window.NoteListLoading = {
    afterDelay,
    start,
    finish,
    connect() {
      input.removeEventListener("input", previewInput);
      window.removeEventListener("DOMContentLoaded", missingController);
    },
  };
})();
