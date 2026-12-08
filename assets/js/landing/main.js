(() => {
  const film = document.getElementById("home-film");
  const toggle = document.getElementById("film-toggle");
  const icon = toggle.querySelector(".icon");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let playbackChoice;

  function syncControl() {
    const label = film.paused ? "Play film" : "Pause film";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    const { ICONS, glyphFor } = window.AppIcons;
    icon.textContent = glyphFor(film.paused ? ICONS.actions.play : ICONS.actions.pause);
  }
  function syncPlayback() {
    const wantsPlayback = playbackChoice ?? !motion.matches;
    if (!wantsPlayback || document.hidden) {
      film.pause();
      return;
    }
    if (!film.hasAttribute("src")) film.src = film.dataset.src;
    film.play().catch(syncControl);
  }

  film.onplay = film.onpause = syncControl;
  film.addEventListener("error", () => {
    playbackChoice = false;
    film.removeAttribute("src");
    film.load();
    syncControl();
  });
  toggle.addEventListener("click", () => {
    playbackChoice = film.paused;
    syncPlayback();
  });
  motion.addEventListener("change", () => {
    if (motion.matches && playbackChoice) playbackChoice = undefined;
    syncPlayback();
  });
  document.addEventListener("visibilitychange", syncPlayback);
  window.addEventListener("pagehide", () => film.pause());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) syncPlayback();
  });
  toggle.hidden = false;
  syncPlayback();

  async function showRecentNotes() {
    const { loadNoteIndex, sortNotes, displayName } = window.ArchiveTaxonomy;
    const list = document.getElementById("recent-notes");
    const notes = sortNotes(await loadNoteIndex()).slice(0, 3);
    for (const note of notes) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = window.ArchiveRoutes.buildNoteDetailPath(note.id);
      const title = document.createElement("span");
      title.lang = /[가-힣]/.test(note.title) ? "ko" : "en";
      title.textContent = note.title;
      const collection = document.createElement("small");
      collection.textContent = displayName(note.collection);
      link.append(title, collection);
      item.append(link);
      list.append(item);
    }
    list.closest("section").hidden = !notes.length;
  }
  // The two static entrances and search form also work when the index is unavailable.
  showRecentNotes().catch(() => {});
})();
