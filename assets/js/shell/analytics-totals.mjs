// Public aggregates only. This module does not read a visitor's analytics choice.
const number = new Intl.NumberFormat("en-US");
const icons = {
  visitor:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19v-1a5 5 0 0 1 5-4h3a5 5 0 0 1 5 4v1M16 4.7a3.5 3.5 0 0 1 0 6.6m2 3a4.6 4.6 0 0 1 3.5 4.5"/>',
  view: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
};

function validDay(day) {
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const time = Date.parse(day);
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(day);
}

export function validAnalyticsTotals(data) {
  const validCount = (value) => Number.isSafeInteger(value) && value >= 0;
  return Boolean(
    data &&
    Object.keys(data).length === 4 &&
    validDay(data.from) &&
    validDay(data.through) &&
    data.from <= data.through &&
    validCount(data.visitors) &&
    data.views &&
    typeof data.views === "object" &&
    !Array.isArray(data.views) &&
    Object.entries(data.views).every(
      ([id, value]) =>
        /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) && validCount(value),
    ),
  );
}

function counter(unit, total, data, compact = false) {
  const count = document.createElement("span");
  count.className = "analytics-totals";
  count.lang = "en";
  const label = number.format(total);
  const suffix = " " + unit + (total === 1 ? "" : "s");
  count.title = label + suffix + " · " + data.from + " – " + data.through + " (KST)";
  count.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24">${icons[unit]}</svg>`;
  const text = document.createElement("span");
  text.textContent = label;
  const name = document.createElement("span");
  if (compact) name.className = "sr-only";
  name.textContent = suffix;
  text.append(name);
  count.append(text);
  return count;
}

function placeArticleCount(article, count) {
  const crumbs = article.querySelector(".note-detail__breadcrumbs");
  const header = crumbs.parentElement;
  crumbs.after(count);
  header.classList.remove("compact-path");
  const wraps = () => count.getBoundingClientRect().top >= crumbs.getBoundingClientRect().bottom;
  if (!wraps()) return;
  header.classList.add("compact-path");
  if (!wraps()) return;
  header.classList.remove("compact-path");
  article.querySelector(".note-detail__actions").before(count);
}

function showArticle(article, data) {
  article.querySelector(".analytics-totals")?.remove();
  const total = data.views[article.dataset.noteId];
  if (!article.hidden && total !== undefined) {
    placeArticleCount(article, counter("view", total, data));
  } else {
    article.querySelector(".note-detail__header").classList.remove("compact-path");
  }
}

function showCards(list, data, mobile) {
  for (const card of list.querySelectorAll(".note-card[data-note-id]")) {
    const id = card.dataset.noteId;
    const total = data.views[id];
    const visible = total !== undefined && (mobile || card.classList.contains("note-card--grid"));
    const current = card.querySelector(".analytics-totals");
    if (visible === Boolean(current)) continue;
    const link = card.querySelector(".note-card__link");
    const context = card.querySelector(".note-card__context");
    if (!visible) {
      current.remove();
      if (context) link.setAttribute("aria-describedby", context.id);
      else link.removeAttribute("aria-describedby");
      continue;
    }
    const count = counter("view", total, data, true);
    count.id = "analytics-totals-" + id;
    (context || card.querySelector(".note-card__title")).after(count);
    link.setAttribute("aria-describedby", context ? context.id + " " + count.id : count.id);
  }
}

export function mountAnalyticsTotals(data) {
  if (!validAnalyticsTotals(data)) return;
  const sections = document.querySelector(".home-sections");
  if (sections) {
    sections.before(counter("visitor", data.visitors, data));
    return;
  }
  const list = document.getElementById("archive-note-list");
  const article = document.getElementById("archive-detail-view");
  if (!list || !article) return;
  const mobile = window.matchMedia("(max-width: 679px)");
  const refreshCards = () => showCards(list, data, mobile.matches);
  const refreshArticle = () => showArticle(article, data);
  function fit() {
    const count = article.querySelector(".analytics-totals");
    if (count && !article.hidden) placeArticleCount(article, count);
  }
  // Pagination and filtering replace the direct children, even without a route change.
  new MutationObserver(refreshCards).observe(list, { childList: true });
  mobile.addEventListener("change", refreshCards);
  window.addEventListener("archive:page-shown", refreshArticle);
  window.addEventListener("resize", fit);
  document.fonts.ready.then(fit);
  refreshCards();
  refreshArticle();
}

// A single fixed public GET per document. Never forward the address, a note ID or a search.
const reportUrl =
  "https://script.google.com/macros/s/AKfycbwkgPgTo1EPDM2vgIrw_3GnHqGjRJx2Y1WAy8MPzwFMRsOWWb3YHx1SXG3fxTMewkxx/exec";

export async function loadAnalyticsTotals(page) {
  if (page !== page.top || page.location.origin !== "https://chochita0311.github.io") {
    return null;
  }
  try {
    const response = await page.fetch(reportUrl, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

if (typeof window !== "undefined") loadAnalyticsTotals(window).then(mountAnalyticsTotals);
