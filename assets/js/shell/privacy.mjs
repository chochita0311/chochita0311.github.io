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
    return { choice: stored.choice, at: stored.at, expires };
  } catch {
    // Malformed data and blocked storage never count as permission.
    return null;
  }
}

function saveChoice(key, choice) {
  try {
    localStorage.setItem(key, JSON.stringify({ choice, at: Date.now() }));
    const saved = readChoice(key);
    return saved?.choice === choice ? saved : null;
  } catch {
    // If a replacement fails (e.g. quota), try to remove any earlier allowance.
    if (choice === "decline") {
      try {
        localStorage.removeItem(key);
      } catch {
        // The notice will report that this browser could not save the change.
      }
    }
    return null;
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

export function mountPrivacy({ measurement, entry } = {}) {
  if (window !== window.top) return;
  const panel = document.querySelector(".privacy-choice");
  const live = location.origin + "/" === window.ArchiveRoutes?.canonicalUrl("/");
  if (live) {
    if (panel) {
      if (location.pathname.replace(/index\.html$/, "") !== "/privacy/") return;
    } else if (!isPublishedPage(window)) {
      // The module can arrive mid-traversal. Wait for the reader to commit its page.
      if (document.getElementById("archive-detail-view")) {
        window.addEventListener("archive:page-shown", () => mountPrivacy({ entry }), {
          once: true,
        });
      }
      return;
    }
    measurement = createGoogleTag(window);
  }
  const key = live ? "chocheetah:analytics:v1" : "chocheetah:analytics-preview:v1";
  if (panel) setup(settingsPage(panel, live), measurement, key);
  else {
    const href = "/assets/css/privacy.css?v=choice-3";
    if (!document.head.querySelector('link[rel="stylesheet"][href^="/assets/css/privacy.css?"]')) {
      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.href = href;
      document.head.append(style);
    }
    setup(libraryPrompt(), measurement, key, entry);
  }
}

function setup(surface, measurement, key, entry) {
  const isPrompt = surface.classList.contains("privacy-prompt");
  const foot = document.querySelector(".privacy-foot");
  const actions = surface.querySelector(".privacy-actions");
  const status = surface.querySelector(".privacy-status");
  let timer;
  let displayed;
  let grantedAt;
  let stopObserving;

  function checkPermission() {
    const saved = readChoice(key);
    if (saved?.choice === "allow" && saved.at === grantedAt) return true;
    // A delivery check can detect loss of consent before the timer or storage event.
    applyChoice(saved);
    return false;
  }

  function applyChoice(saved, { failed = false, includeCurrent = false, initialPage } = {}) {
    clearTimeout(timer);
    if (saved) {
      // The browser's maximum timer delay is shorter than 180 days.
      timer = setTimeout(refresh, Math.min(saved.expires - Date.now(), 2 ** 31 - 1));
    }
    // Keep focus on the same button when the reader returns to an unchanged tab.
    const next = failed ? "failed" : (saved?.choice ?? "pending");
    // Withdrawal and a new grant may both precede the first storage notification.
    // Use the selection time to discard the queue from the previous grant.
    const grant = next === "allow" ? saved.at : undefined;
    if (displayed === next && grantedAt === grant) return;
    const wasAllowed = displayed === "allow";
    displayed = next;
    grantedAt = grant;
    if (next !== "allow" || wasAllowed) {
      stopObserving?.();
      stopObserving = undefined;
      measurement?.stop();
    }
    renderChoice(saved, failed);
    if (next === "allow" && isPrompt) {
      const stop = observeAnalytics({
        includeCurrent,
        initialPage,
        measurement,
        isAllowed: checkPermission,
      });
      // The synchronous first opening also checks the stored choice.
      if (grantedAt === grant) stopObserving = stop;
      else stop();
    }
  }

  function renderChoice(saved, failed) {
    if (isPrompt) {
      surface.hidden = Boolean(saved);
      if (foot) foot.hidden = !saved;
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
    const saved = saveChoice(key, choice);
    applyChoice(saved, { failed: !saved, includeCurrent: true });
  }

  function refresh(includeCurrent = false) {
    applyChoice(readChoice(key), { includeCurrent });
  }
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) refresh();
  });
  window.addEventListener("pageshow", (event) => refresh(event.persisted));
  if (isPrompt && measurement) {
    // Run before the tag's automatic click and page scroll listeners.
    const beforeInteraction = () => {
      if (grantedAt) checkPermission();
    };
    window.addEventListener("click", beforeInteraction, { capture: true });
    window.addEventListener("scroll", beforeInteraction, { capture: true, passive: true });
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  const saved = readChoice(key);
  // Only a grant already in force at entry covers that page. A later cross-tab
  // grant starts with the next opening, even when the import was slow.
  const includeCurrent = !entry || saved?.at <= entry.at;
  applyChoice(saved, { includeCurrent, initialPage: includeCurrent ? entry?.page : null });
}
