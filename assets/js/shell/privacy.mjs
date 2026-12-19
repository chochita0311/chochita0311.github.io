import { isPublishedPage, observeAnalytics } from "./page-views.mjs";
import { createGoogleTag } from "./google-tag.mjs";

const lifetime = 180 * 24 * 60 * 60 * 1000;

function readChoice(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (!stored || !["allow", "decline"].includes(stored.choice)) return null;
    const now = Date.now();
    if (!Number.isSafeInteger(stored.at) || stored.at <= 0 || stored.at > now) return null;
    const expires = stored.at + lifetime;
    if (expires <= now) {
      localStorage.removeItem(key);
      return null;
    }
    return { choice: stored.choice, expires };
  } catch {
    // Malformed data and blocked storage never count as permission.
    return null;
  }
}

function saveChoice(key, choice) {
  try {
    localStorage.setItem(key, JSON.stringify({ choice, at: Date.now() }));
    return readChoice(key)?.choice === choice;
  } catch {
    // If a replacement fails (e.g. quota), try to remove any earlier allowance.
    if (choice === "decline") {
      try {
        localStorage.removeItem(key);
      } catch {
        // The notice will report that this browser could not save the change.
      }
    }
    return false;
  }
}

function settingsPage(panel, live) {
  const back = document.getElementById("privacy-back");
  if (document.referrer === location.origin + "/" && history.length > 1) {
    back.lastElementChild.textContent = "Back";
    back.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      history.back();
    });
  }
  document.getElementById("privacy-memory").hidden = live;
  document.getElementById("privacy-live").hidden = !live;
  document.getElementById("privacy-inactive").hidden = true;
  panel.hidden = false;
  return panel;
}

function libraryPrompt() {
  const prompt = document.createElement("aside");
  prompt.setAttribute("aria-label", "Analytics cookies");
  prompt.className = "privacy-prompt";
  prompt.innerHTML = `
    <p><span class="privacy-status" role="status"></span>
      <a class="privacy-link" href="/privacy/" referrerpolicy="origin">Privacy</a>
    </p>
    <div class="privacy-actions"></div>`;
  const home = document.querySelector(".home-main");
  if (home) {
    const foot = document.createElement("div");
    foot.className = "privacy-foot";
    foot.hidden = true;
    foot.append(prompt.querySelector("a").cloneNode(true));
    home.append(foot);
  }

  const updateInset = () => {
    document.documentElement.style.setProperty("--privacy-inset", prompt.offsetHeight + "px");
  };
  document.body.append(prompt);
  new ResizeObserver(updateInset).observe(prompt);
  return prompt;
}

export function mountPrivacy({ measurement } = {}) {
  if (window !== window.top) return;
  const panel = document.querySelector(".privacy-choice");
  const live = location.origin + "/" === window.ArchiveRoutes?.canonicalUrl("/");
  if (live) {
    if (
      panel
        ? location.pathname.replace(/index\.html$/, "") !== "/privacy/"
        : !isPublishedPage(window)
    )
      return;
    measurement = createGoogleTag(window);
  }
  const key = live ? "chocheetah:analytics:v1" : "chocheetah:analytics-preview:v1";
  if (panel) setup(settingsPage(panel, live), measurement, key);
  else {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = "/assets/css/privacy.css?v=choice-2";
    style.onload = () => setup(libraryPrompt(), measurement, key);
    document.head.append(style);
  }
}

function setup(surface, measurement, key) {
  const isPrompt = surface.classList.contains("privacy-prompt");
  const foot = document.querySelector(".privacy-foot");
  const actions = surface.querySelector(".privacy-actions");
  const status = surface.querySelector(".privacy-status");
  let timer;
  let displayed;
  let stopObserving;

  function render({ failed = false, includeCurrent = false } = {}) {
    clearTimeout(timer);
    const saved = failed ? null : readChoice(key);
    if (saved) {
      // The browser's maximum timer delay is shorter than 180 days.
      timer = setTimeout(refresh, Math.min(saved.expires - Date.now(), 2 ** 31 - 1));
    }
    // Keep focus on the same button when the reader returns to an unchanged tab.
    const next = failed ? "failed" : (saved?.choice ?? "pending");
    if (displayed === next) return;
    displayed = next;
    if (next !== "allow") measurement?.stop();
    if (isPrompt) {
      surface.hidden = Boolean(saved);
      if (foot) foot.hidden = !saved;
      stopObserving?.();
      stopObserving = undefined;
      if (next === "allow") {
        stopObserving = observeAnalytics({
          includeCurrent,
          measurement,
          // Expiry and cross-tab updates can precede their timer or storage event.
          isAllowed: () => readChoice(key)?.choice === "allow",
        });
      }
      if (saved) return;
    }

    const focused = actions.contains(document.activeElement);
    actions.replaceChildren();
    if (failed) {
      status.textContent = "This browser couldn’t save your choice. Analytics is off.";
      if (isPrompt) {
        addButton("Dismiss", () => {
          surface.hidden = true;
          if (foot) foot.hidden = false;
        });
        return;
      }
    } else if (saved?.choice === "allow") {
      status.textContent = "Allowed in this browser";
    } else if (saved?.choice === "decline") {
      status.textContent = "Off in this browser";
    } else {
      status.textContent = isPrompt
        ? "Allow Google Analytics cookies to measure visits, scrolling and link clicks?"
        : "No choice saved";
    }
    if (saved?.choice !== "decline") {
      addButton(saved ? "Turn off analytics" : "Decline", () => choose("decline"));
    }
    if (saved?.choice !== "allow") {
      addButton(saved ? "Allow analytics" : "Allow", () => choose("allow"));
    }
    if (focused) actions.firstElementChild.focus({ preventScroll: true });
  }

  function addButton(label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", onClick);
    actions.append(button);
  }

  function choose(choice) {
    render({ failed: !saveChoice(key, choice), includeCurrent: true });
  }

  function refresh() {
    render();
  }
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) refresh();
  });
  window.addEventListener("pageshow", (event) => render({ includeCurrent: event.persisted }));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  render({ includeCurrent: true });
}
