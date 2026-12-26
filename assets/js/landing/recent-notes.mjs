import { noteIndex } from "../note/index-data.mjs";

export async function showRecentNotes(taxonomy, doc = document, routes = window.ArchiveRoutes) {
  const { loadNoteIndex, sortNotes, displayName } = taxonomy;
  const list = doc.getElementById("recent-notes");
  const notes = sortNotes(await loadNoteIndex()).slice(0, 3);
  for (const note of notes) {
    const item = doc.createElement("li");
    const link = doc.createElement("a");
    link.href = routes.buildNoteDetailPath(note);
    const title = doc.createElement("span");
    title.lang = /[가-힣]/.test(note.title) ? "ko" : "en";
    title.textContent = note.title;
    const collection = doc.createElement("small");
    collection.textContent = displayName(note.collection);
    link.append(title, collection);
    item.append(link);
    list.append(item);
  }
  list.closest("section").hidden = !notes.length;
}

// Cached Home documents still request this module after DOMContentLoaded.
if (typeof window !== "undefined") showRecentNotes(noteIndex).catch(() => {});
