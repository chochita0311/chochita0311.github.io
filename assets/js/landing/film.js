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
})();
