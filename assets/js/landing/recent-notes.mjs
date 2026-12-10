import { noteIndex } from "../note/index-data.mjs";

export async function showRecentNotes(taxonomy) {
  const { loadNoteIndex, sortNotes, displayName } = taxonomy;
  const list = document.getElementById("recent-notes");
  const notes = sortNotes(await loadNoteIndex()).slice(0, 3);
  for (const note of notes) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = window.ArchiveRoutes.buildNoteDetailPath(note);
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
if (typeof window !== "undefined") showRecentNotes(noteIndex).catch(() => {});
