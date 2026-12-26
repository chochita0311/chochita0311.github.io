(() => {
  const VIEW_PAGE_SIZES = {
    list: [5, 10, 20],
    grid: [6, 12, 18],
  };
  const DEFAULT_PAGE_SIZE_BY_VIEW = {
    list: 10,
    grid: 6,
  };
  const MOBILE_LIST_ONLY_MAX_WIDTH = 1023;

  function isMobileListOnlyViewport() {
    return window.innerWidth <= MOBILE_LIST_ONLY_MAX_WIDTH;
  }

  function normalizeArchiveViewMode(viewMode) {
    if (isMobileListOnlyViewport()) {
      return "list";
    }

    return viewMode === "grid" ? "grid" : "list";
  }

  function pageSizeOptionsForView(viewMode) {
    return VIEW_PAGE_SIZES[normalizeArchiveViewMode(viewMode)] || VIEW_PAGE_SIZES.list;
  }

  function defaultPageSizeForView(viewMode) {
    return (
      DEFAULT_PAGE_SIZE_BY_VIEW[normalizeArchiveViewMode(viewMode)] ||
      DEFAULT_PAGE_SIZE_BY_VIEW.list
    );
  }

  function paginationMarkup() {
    const { ICONS, renderIcon } = window.AppIcons;
    return `
<div class="archive-footer__pagination">
<span class="archive-footer__page" id="archive-page-label"></span>
<div class="pagination-controls">
<button class="pagination-button pagination-button--disabled" id="archive-prev-button" aria-label="Previous page" type="button">
${renderIcon(ICONS.navigation.previous)}
</button>
<button class="pagination-button pagination-button--primary" id="archive-next-button" aria-label="Next page" type="button">
${renderIcon(ICONS.navigation.next)}
</button>
</div>
</div>`;
  }

  function setPaginationButtonState(button, isEnabled) {
    if (!button) {
      return;
    }

    if (isEnabled) {
      button.classList.add("pagination-button--primary");
      button.classList.remove("pagination-button--disabled");
      button.disabled = false;
      return;
    }

    button.classList.add("pagination-button--disabled");
    button.classList.remove("pagination-button--primary");
    button.disabled = true;
  }

  function preserveFooterAnchor(anchorElement, renderAction) {
    const beforeTop = anchorElement?.getBoundingClientRect().top;

    renderAction();

    if (typeof beforeTop !== "number") {
      return;
    }

    // Count labels can wrap titles. Measure after list observers finish, before paint.
    queueMicrotask(() => {
      const nextAnchor = document.getElementById(anchorElement.id);
      if (!nextAnchor) return;
      const afterTop = nextAnchor.getBoundingClientRect().top;
      nextAnchor.focus({ preventScroll: true });
      window.scrollBy(0, afterTop - beforeTop);
    });
  }

  function markViewButtons(buttons, viewMode) {
    buttons.forEach((button) => {
      const isActive = button.dataset.archiveView === normalizeArchiveViewMode(viewMode);

      button.classList.toggle("archive-view-toggle__button--active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  function createController({
    state,
    elements,
    renderArchivePage,
    updateViewMode,
    flushPendingInput,
  }) {
    let viewToggleBound = false;
    let pageSizeBound = false;

    function applyViewModeToList() {
      const noteList = elements.noteList();

      if (!noteList) {
        return;
      }

      noteList.dataset.viewMode = normalizeArchiveViewMode(state.viewMode);
    }

    function syncPageSizeControl() {
      const current = elements.pageSizeCurrent();
      const menu = elements.pageSizeMenu();

      if (!current || !menu) {
        return;
      }

      const options = pageSizeOptionsForView(state.viewMode);
      setPageSizeMenuOpen(false);
      current.textContent = String(state.pageSize);
      elements.pageSizeTrigger().setAttribute("aria-label", `Notes per page, ${state.pageSize}`);
      menu.innerHTML = options
        .map((value) => {
          const isSelected = value === state.pageSize;
          return `<button class="archive-page-size__option${isSelected ? " archive-page-size__option--selected" : ""}" data-archive-page-size="${String(value)}" role="menuitemradio" tabindex="-1" aria-checked="${isSelected ? "true" : "false"}" type="button"><span>${String(value)}</span>${isSelected ? window.AppIcons.renderIcon(window.AppIcons.ICONS.actions.checked, { className: "archive-page-size__check" }) : ""}</button>`;
        })
        .join("");
    }

    function setPageSizeMenuOpen(isOpen) {
      const root = elements.pageSizeRoot();
      const trigger = elements.pageSizeTrigger();
      const menu = elements.pageSizeMenu();

      if (!root || !trigger || !menu) {
        return;
      }

      root.dataset.open = isOpen ? "true" : "false";
      trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      menu.hidden = !isOpen;
      if (isOpen) {
        const bounds = root.getBoundingClientRect();
        const below = document.documentElement.clientHeight - bounds.bottom;
        const above =
          bounds.top - (document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0);
        const opensUp = below < menu.scrollHeight + 8 && above > below;
        menu.toggleAttribute("data-above", opensUp);
        menu.style.maxHeight = Math.max(0, (opensUp ? above : below) - 8) + "px";
        menu.querySelector('[aria-checked="true"]')?.focus({ preventScroll: true });
      }
    }

    function syncViewToggleButtons() {
      markViewButtons(elements.viewButtons(), state.viewMode);
    }

    function bindPaginationControls() {
      const prevButton = elements.prevButton();
      const nextButton = elements.nextButton();

      if (prevButton) {
        prevButton.onclick = (event) => {
          if (state.page <= 1 || flushPendingInput()) {
            return;
          }

          state.page -= 1;
          preserveFooterAnchor(event.currentTarget, () => {
            renderArchivePage();
          });
        };
      }

      if (nextButton) {
        nextButton.onclick = (event) => {
          const totalPages = Math.max(1, Math.ceil(state.notes.length / state.pageSize));

          if (state.page >= totalPages || flushPendingInput()) {
            return;
          }

          state.page += 1;
          preserveFooterAnchor(event.currentTarget, () => {
            renderArchivePage();
          });
        };
      }
    }

    function bindPageSizeControl() {
      const root = elements.pageSizeRoot();
      const trigger = elements.pageSizeTrigger();
      const menu = elements.pageSizeMenu();

      if (!root || !trigger || !menu) {
        return;
      }

      if (root.dataset.bound !== "true") {
        trigger.addEventListener("click", () => {
          const isOpen = trigger.getAttribute("aria-expanded") === "true";
          setPageSizeMenuOpen(!isOpen);
        });

        root.addEventListener("focusout", (event) => {
          if (!root.contains(event.relatedTarget)) setPageSizeMenuOpen(false);
        });
        root.addEventListener("keydown", (event) => {
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          if (menu.hidden) {
            setPageSizeMenuOpen(true);
            return;
          }
          const options = [...menu.querySelectorAll("button")];
          const index = options.indexOf(document.activeElement);
          const next =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? options.length - 1
                : (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
          options[next]?.focus();
        });
        menu.addEventListener("click", (event) => {
          const option = event.target.closest("[data-archive-page-size]");

          if (!option) {
            return;
          }

          const nextPageSize = Number.parseInt(option.dataset.archivePageSize, 10);

          if (!Number.isInteger(nextPageSize) || nextPageSize <= 0) {
            return;
          }

          state.pageSize = nextPageSize;
          state.page = 1;
          setPageSizeMenuOpen(false);
          if (!flushPendingInput()) renderArchivePage();
          trigger.focus({ preventScroll: true });
        });

        root.dataset.bound = "true";
      }

      if (!pageSizeBound) {
        document.addEventListener("click", (event) => {
          const currentRoot = elements.pageSizeRoot();

          if (!currentRoot || currentRoot.contains(event.target)) {
            return;
          }

          setPageSizeMenuOpen(false);
        });

        document.addEventListener("keydown", (event) => {
          if (event.key === "Escape" && elements.pageSizeMenu()?.hidden === false) {
            setPageSizeMenuOpen(false);
            elements.pageSizeTrigger()?.focus({ preventScroll: true });
          }
        });

        pageSizeBound = true;
      }
    }

    function bindViewToggleControls() {
      if (viewToggleBound) {
        return;
      }

      elements.viewButtons().forEach((button) => {
        button.addEventListener("click", () => {
          const nextMode = button.dataset.archiveView;

          if (nextMode === state.viewMode) {
            return;
          }

          updateViewMode(nextMode);
        });
      });

      viewToggleBound = true;
    }

    return {
      applyViewModeToList,
      bindPageSizeControl,
      bindPaginationControls,
      bindViewToggleControls,
      defaultPageSizeForView,
      isMobileListOnlyViewport,
      normalizeArchiveViewMode,
      setPaginationButtonState,
      syncPageSizeControl,
      syncViewToggleButtons,
    };
  }

  window.NoteArchiveControls = {
    paginationMarkup,
    markViewButtons,
    createController,
    defaultPageSizeForView,
    isMobileListOnlyViewport,
    normalizeArchiveViewMode,
    pageSizeOptionsForView,
  };
})();
