export function createNoteIndex() {
  function notesIndexPath() {
    return "/assets/generated/archives-index.json?v=note-folders-1";
  }

  function compareDates(a, b) {
    return (
      (b.updated || "").localeCompare(a.updated || "") ||
      (b.created || "").localeCompare(a.created || "")
    );
  }
  function compareCollections(a, b) {
    return a.category.localeCompare(b.category) || a.collection.localeCompare(b.collection);
  }
  function compareTitles(a, b) {
    return a.title.localeCompare(b.title);
  }
  function sortNotes(notes) {
    return [...notes].sort(
      (a, b) => compareDates(a, b) || compareCollections(a, b) || compareTitles(a, b),
    );
  }
  function sortNotesByCollection(notes) {
    return [...notes].sort(
      (a, b) => compareCollections(a, b) || compareDates(a, b) || compareTitles(a, b),
    );
  }
  let noteIndexRequest;
  function loadNoteIndex() {
    if (!noteIndexRequest)
      noteIndexRequest = fetch(notesIndexPath())
        .then((response) => {
          if (!response.ok) throw new Error("Cannot load the note directory");
          return response.json();
        })
        .then((notes) =>
          notes.map((note) => ({
            ...note,
            tags: Array.isArray(note.tags) ? note.tags : [],
            created: note.created || note.date || "",
            updated: note.updated || "",
          })),
        )
        .catch((error) => {
          noteIndexRequest = null;
          throw error;
        });
    return noteIndexRequest;
  }
  function buildCategoryArchive(notes) {
    const categories = new Map();

    notes.forEach((note) => {
      if (!note.category || !note.collection) {
        return;
      }

      if (!categories.has(note.category)) {
        categories.set(note.category, {
          name: note.category,
          totalNotes: 0,
          collections: new Map(),
        });
      }

      const category = categories.get(note.category);
      category.totalNotes += 1;

      if (!category.collections.has(note.collection)) {
        category.collections.set(note.collection, {
          name: note.collection,
          noteCount: 0,
        });
      }

      category.collections.get(note.collection).noteCount += 1;
    });

    return [...categories.values()]
      .sort((left, right) => left.name.localeCompare(right.name))
      .map((category) => ({
        ...category,
        collections: [...category.collections.values()].sort((left, right) =>
          left.name.localeCompare(right.name),
        ),
      }));
  }

  const displayNames = {
    DATABASE: "Database",
    JAVA: "Java",
    mysql: "MySQL",
    jpa: "JPA",
    api: "API",
    sql: "SQL",
    "spring-data-jpa": "Spring Data JPA",
    "apache-poi": "Apache POI",
    csv: "CSV",
    xlsx: "XLSX",
    oop: "OOP",
    notnull: "@NotNull",
    http: "HTTP",
    aop: "AOP",
    aws: "AWS",
    di: "DI",
    openapi: "OpenAPI",
  };
  function displayName(value) {
    if (Object.hasOwn(displayNames, value)) return displayNames[value];
    return String(value || "")
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }
  return {
    buildCategoryArchive,
    notesIndexPath,
    displayName,
    sortNotes,
    sortNotesByCollection,
    loadNoteIndex,
  };
}

// The classic menu and the recent writing module share one request per page.
export const noteIndex =
  typeof window === "undefined"
    ? createNoteIndex()
    : (window.ArchiveTaxonomy ??= createNoteIndex());
