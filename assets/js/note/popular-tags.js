(() => {
  function countNoteTags(notes) {
    const tagCounts = new Map();

    notes.forEach((note) => {
      [...new Set(note.tags)].forEach((tag) => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      });
    });

    return tagCounts;
  }

  function buildPopularTags(notes, tagCounts = countNoteTags(notes)) {
    return [...tagCounts.entries()]
      .filter(([, count]) => count >= 5)
      .sort((left, right) => {
        if (right[1] !== left[1]) {
          return right[1] - left[1];
        }

        return left[0].localeCompare(right[0]);
      })
      .map(([tag, count]) => ({ tag, count }));
  }

  function tagPicker({ prettifyTag, selectTag, state }) {
    const trigger = document.getElementById("archive-tag-filter");
    const panel = document.getElementById("archive-tag-panel");
    const search = document.getElementById("archive-tag-query");
    const caption = document.getElementById("archive-tag-caption");
    const options = panel.querySelector(".tag-panel__options");
    const clear = panel.querySelector("[data-clear-tag]");
    const more = panel.querySelector("[data-show-tags]");
    const root = trigger.parentElement;
    let tags = [];
    let scopeCount = 0;
    let showAll = false;

    function suggestionPriority(option) {
      if (option.tag === state.activeTag) return 0;
      if (option.count === scopeCount) return 3;
      return option.namesCollection ? 2 : 1;
    }

    function render() {
      const query = search.value.normalize("NFKC").trim().toLowerCase();
      const matches = tags.filter(({ tag, label }) =>
        [label, tag].some((value) => value.normalize("NFKC").toLowerCase().includes(query)),
      );
      const suggested = !query && !showAll && tags.length > 6;
      const visible = suggested
        ? matches
            .sort((a, b) => suggestionPriority(a) - suggestionPriority(b) || b.count - a.count)
            .slice(0, 6)
        : matches;
      caption.textContent = suggested ? "Suggested tags" : "All tags";
      if (query) {
        caption.textContent = visible.length
          ? `${visible.length} matching ${visible.length === 1 ? "tag" : "tags"}`
          : "No matching tags";
      }
      options.replaceChildren(
        ...visible.map(({ tag, label, count }) => {
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.tag = tag;
          button.setAttribute("aria-pressed", String(state.activeTag === tag));
          button.setAttribute("aria-label", `${label}, ${count} ${count === 1 ? "note" : "notes"}`);
          const number = document.createElement("span");
          number.textContent = count;
          button.append(label, number);
          return button;
        }),
      );
      options.scrollTop = 0;
      clear.hidden = !state.activeTag;
      more.hidden = !suggested;
      more.textContent = "Browse all " + tags.length + " tags";
    }

    function close(restoreFocus = false) {
      panel.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      if (restoreFocus) trigger.focus({ preventScroll: true });
    }
    function open() {
      showAll = false;
      search.value = "";
      render();
      panel.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      search.focus({ preventScroll: true });
    }
    trigger.addEventListener("click", () => (panel.hidden ? open() : close()));
    search.addEventListener("input", render);
    more.addEventListener("click", () => {
      showAll = true;
      render();
      search.focus();
    });
    panel.addEventListener("click", (event) => {
      const option = event.target.closest("[data-tag], [data-clear-tag]");
      if (!option) return;
      close(true);
      if ((option.dataset.tag || null) !== state.activeTag) selectTag(option.dataset.tag || null);
    });
    root.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) {
        event.preventDefault();
        close(true);
      } else if (["ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        if (panel.hidden) open();
        const buttons = [...options.children];
        const index = buttons.indexOf(document.activeElement);
        const next =
          event.key === "ArrowDown" ? index + 1 : index < 0 ? buttons.length - 1 : index - 1;
        (buttons[next] || search).focus();
      }
    });
    root.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !root.contains(event.relatedTarget)) close();
    });
    document.addEventListener("pointerdown", (event) => {
      if (!panel.hidden && !root.contains(event.target)) close();
    });
    return (notes) => {
      close();
      const counts = countNoteTags(notes);
      scopeCount = notes.length;
      const collectionLabels = new Set(
        notes.flatMap((note) => [prettifyTag(note.category), prettifyTag(note.collection)]),
      );
      tags = [...counts]
        .map(([tag, count]) => {
          const label = prettifyTag(tag);
          return { tag, count, label, namesCollection: collectionLabels.has(label) };
        })
        .sort((a, b) => a.label.localeCompare(b.label));
      const selected = state.activeTag && prettifyTag(state.activeTag);
      document.getElementById("archive-tag-label").textContent = selected || "Tags";
      trigger.setAttribute("aria-label", selected ? "Filter by tag, " + selected : "Filter by tag");
      trigger.toggleAttribute("data-selected", Boolean(selected));
      trigger.disabled = !selected && !tags.length;
    };
  }

  function popularTagsMarkup(tags, selected, escapeHtml, prettifyTag) {
    return tags
      .map(
        ({ tag, count }) => `
<button class="tag-chip" type="button" aria-pressed="${selected === tag}" data-popular-tag="${escapeHtml(tag)}">
<span>${escapeHtml(prettifyTag(tag))}</span>
<span class="tag-chip__count">${String(count)}</span>
</button>`,
      )
      .join("");
  }

  function createController({ escapeHtml, mount, prettifyTag, selectTag, state }) {
    mount()?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-popular-tag]");
      if (!button) return;
      const tag = button.getAttribute("aria-pressed") === "true" ? null : button.dataset.popularTag;
      selectTag(tag, { global: true });
    });
    const updateTagOptions = tagPicker({ prettifyTag, selectTag, state });

    function renderPopularTags() {
      const mountElement = mount();

      if (!mountElement) {
        return;
      }

      mountElement.removeAttribute("inert");
      const tags = buildPopularTags(state.allNotes, state.tagCounts);

      if (tags.length === 0) {
        mountElement.innerHTML =
          '<span class="note-detail__rail-empty">No repeated tags yet.</span>';
        return;
      }

      const selected =
        state.category || state.searchQuery || state.activeNotePath ? null : state.activeTag;
      if (mountElement.querySelector("[data-popular-tag]")) {
        for (const button of mountElement.querySelectorAll("[data-popular-tag]")) {
          button.setAttribute("aria-pressed", String(button.dataset.popularTag === selected));
        }
        return;
      }
      mountElement.innerHTML = popularTagsMarkup(tags, selected, escapeHtml, prettifyTag);
    }

    return {
      buildPopularTags,
      renderPopularTags,
      updateTagOptions,
    };
  }

  window.NoteArchivePopularTags = {
    popularTagsMarkup,
    buildPopularTags,
    countNoteTags,
    createController,
  };
})();
