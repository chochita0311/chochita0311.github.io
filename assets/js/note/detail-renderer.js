function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function summaryMarkup(value) {
  return escapeHtml(String(value || "")).replace(/`([^`]+)`/g, "<code>$1</code>");
}

function titleMarkup(value) {
  return escapeHtml(String(value || "")).replace(/([a-z])([A-Z][a-z])/g, "$1<wbr>$2");
}

function titleFromPath(path) {
  return path.split("/").pop().replace(/\.md$/, "");
}

function parseFrontmatter(markdown) {
  if (!markdown.startsWith("---\n")) {
    return { attributes: {}, body: markdown };
  }

  const endIndex = markdown.indexOf("\n---\n", 4);

  if (endIndex === -1) {
    return { attributes: {}, body: markdown };
  }

  const rawFrontmatter = markdown.slice(4, endIndex).split("\n");
  const body = markdown.slice(endIndex + 5);
  const attributes = {};
  let currentKey = null;

  rawFrontmatter.forEach((line) => {
    if (line.startsWith("  - ") && currentKey) {
      if (!Array.isArray(attributes[currentKey])) {
        attributes[currentKey] = [];
      }

      attributes[currentKey].push(line.replace("  - ", "").trim());
      return;
    }

    const separatorIndex = line.indexOf(":");

    if (separatorIndex === -1) {
      return;
    }

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();

    currentKey = key;

    if (!value) {
      attributes[key] = [];
      return;
    }

    attributes[key] = value.replace(/^"(.*)"$/, "$1");
  });

  return { attributes, body };
}

function isNoiseLine(line, title) {
  const normalized = line.replace(/^-\s*/, "").trim();

  if (!normalized) {
    return true;
  }

  if (normalized === title) {
    return true;
  }

  if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
    return true;
  }

  if (normalized.startsWith("[") && normalized.includes("](http")) {
    return true;
  }

  return false;
}

function extractSummary(markdown, fallbackTitle) {
  const lines = markdown
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines) {
    if (line.match(/^#{2,6}\s+/)) {
      return line.replace(/^#{2,6}\s+/, "").trim();
    }
  }

  for (const line of lines) {
    if (!isNoiseLine(line, fallbackTitle)) {
      return line.replace(/^-\s*/, "").trim();
    }
  }

  return `Study note for ${fallbackTitle}.`;
}

function closingDelimiter(text, start, open, close) {
  let depth = 1;
  for (let i = start + 1; i < text.length && text[i] !== "\n"; i += 1) {
    if (text[i] === open) depth += 1;
    if (text[i] === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function* externalLinks(text) {
  const starts = /\[|https?:\/\/[^\s<>"`]+/g;
  for (let match; (match = starts.exec(text)); ) {
    const start = match.index;
    if (match[0] === "[") {
      const labelEnd = closingDelimiter(text, start, "[", "]");
      if (labelEnd < 0 || text[labelEnd + 1] !== "(") continue;
      const close = closingDelimiter(text, labelEnd + 1, "(", ")");
      if (close < 0) continue;
      const url = text.slice(labelEnd + 2, close);
      if (!/^https?:\/\/[^\s<>"`]+$/.test(url)) continue;
      starts.lastIndex = close + 1;
      yield { start, end: close + 1, url, label: text.slice(start + 1, labelEnd) };
      continue;
    }

    // In prose, keep parentheses inside a URL such as a Javadoc method anchor.
    // The first unmatched closing parenthesis belongs to the surrounding text.
    const candidate = match[0];
    let depth = 0;
    let length = 0;
    for (const ch of candidate) {
      if (ch === ")" && depth === 0) break;
      if (ch === "(") depth += 1;
      if (ch === ")") depth -= 1;
      length += ch.length;
    }
    let url = candidate.slice(0, length).replace(/[.,;:!?]+$/, "");
    const emphasis = url.match(/(\*{1,3}|_{1,3})$/)?.[0];
    if (emphasis) {
      const opener = text.lastIndexOf(emphasis, start - 1);
      const inside = text.slice(opener + emphasis.length, start);
      if (
        opener >= 0 &&
        (opener === 0 || /[\s([{>]/.test(text[opener - 1])) &&
        !/^\s|\n/.test(inside)
      ) {
        url = url.slice(0, -emphasis.length);
      }
    }
    starts.lastIndex = start + url.length;
    yield { start, end: starts.lastIndex, url };
  }
}

function extractReferences(markdown) {
  return [...new Set(Array.from(externalLinks(markdown), (link) => link.url))];
}

function shortenReference(url, hostOnly = false) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    const path = parsed.pathname.replace(/\/+$/, "");

    if (hostOnly || !path || path === "/") {
      return host;
    }

    const segments = path.split("/").filter(Boolean);
    const tail = segments.slice(0, 2).join("/");

    return `${host}/${tail}`;
  } catch {
    return url;
  }
}

function slugifyHeading(value) {
  return value
    .toLowerCase()
    .replaceAll(/[`"'.,/()]/g, "")
    .replaceAll(/[^\p{Letter}\p{Number}\s-]/gu, "")
    .trim()
    .replaceAll(/\s+/g, "-");
}

function breakQualifiedName(text) {
  return text
    .replace(/([./_]|::)(?=[A-Za-z_$])/g, "$1<wbr>")
    .replace(/([a-z])(?=[A-Z][a-z])/g, "$1<wbr>");
}

function formatInlineText(escapedText, context) {
  const codeSpans = [];
  let output = escapedText.replace(/`([^`]+)`/g, (_, code) => {
    const index = codeSpans.length;
    codeSpans.push(code);
    return `<code:${index}>`;
  });
  output = output.replace(/\*\*\*([^*]+)\*\*\*/g, "<strong><em>$1</em></strong>");
  output = output.replace(/___([^_]+)___/g, "<strong><em>$1</em></strong>");
  output = output.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  output = output.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  output = output.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  output = output.replace(/_([^_]+)_/g, "<em>$1</em>");
  return output.replace(/<code:(\d+)>(\p{Script=Hangul}*)/gu, (_, index, suffix) => {
    const literal = context ? breakQualifiedName(codeSpans[index]) : codeSpans[index];
    const codeClass = context === "outline" ? "" : ' class="note-detail__inline-code"';
    const term = `<code${codeClass}>${literal}</code>${suffix}`;
    return context === "heading" ? `<span class="note-detail__heading-term">${term}</span>` : term;
  });
}

function applyInlineMarkdown(value, context) {
  const links = [];
  let text = "";
  let offset = 0;
  for (const { start, end, url, label } of externalLinks(value)) {
    const href = escapeHtml(url);
    const caption = label === undefined ? href : formatInlineText(escapeHtml(label), context);
    text += escapeHtml(value.slice(offset, start)) + `<link:${links.length}>`;
    // Contents is already a button. Retain the visible label and its inline formatting.
    links.push(
      context === "outline"
        ? caption
        : `<a href="${href}" target="_blank" rel="noreferrer">${caption}</a>`,
    );
    offset = end;
  }
  text += escapeHtml(value.slice(offset));
  return formatInlineText(text, context).replace(
    /<link:(\d+)>(\p{Script=Hangul}*)/gu,
    (_, i, suffix) => {
      const term = links[i] + suffix;
      return context === "heading" && suffix
        ? `<span class="note-detail__heading-term">${term}</span>`
        : term;
    },
  );
}

const shellLabels = ["bash", "sh", "zsh", "shell", "console", "terminal"];

function getCodeBlockPresentation(label) {
  const normalized = label.trim().toLowerCase();

  if (shellLabels.includes(normalized)) {
    return {
      label: "Terminal",
      language: "bash",
      variantClass: " note-detail__code-block--terminal",
    };
  }

  return {
    label: normalized === "md" ? "Markdown" : normalized.toUpperCase() || "Code",
    language: normalized,
    variantClass: "",
  };
}

function renderCodeBlock(lines, label = "") {
  const presentation = getCodeBlockPresentation(label);
  const escapedLabel = escapeHtml(presentation.label);
  const source = escapeHtml(lines.join("\n"));

  return `
    <figure class="note-detail__code-block${presentation.variantClass}">
      <figcaption class="note-detail__code-header">
        <span class="note-detail__code-label">${escapedLabel}</span>
        <button type="button" class="code-copy" aria-label="Copy code" title="Copy code">${window.AppIcons.renderIcon(window.AppIcons.ICONS.actions.copy)}</button>
      </figcaption>
      <pre class="note-detail__code"><code data-code-language="${escapeHtml(presentation.language)}">${source}</code></pre>
    </figure>`;
}

function renderSvgFigure(line) {
  const match = line
    .trim()
    .match(/^!\[([^\]]+)\]\((\/assets\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.svg)\)$/u);
  if (!match || !match[1].trim()) {
    return "";
  }

  const alt = escapeHtml(match[1].trim());
  const src = escapeHtml(match[2]);
  return `
    <figure class="note-detail__figure">
      <img src="${src}" alt="${alt}">
    </figure>`;
}

function renderList(items, ordered) {
  const tag = ordered ? "ol" : "ul";
  const orderedClass = ordered ? " note-detail__list--ordered" : "";

  return `<${tag} class="note-detail__list${orderedClass}">${items
    .map((item) => `<li>${applyInlineMarkdown(item)}</li>`)
    .join("")}</${tag}>`;
}

function renderParagraph(lines) {
  return `<p>${lines.map((line) => applyInlineMarkdown(line.trimEnd())).join("<br>\n")}</p>`;
}

function parseTableCells(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparatorLine(line) {
  return /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(line.trim());
}

function isTableRowLine(line) {
  const trimmed = line.trim();

  return trimmed.includes("|") && trimmed.startsWith("|") && trimmed.endsWith("|");
}

function tableComparisonTerms(html) {
  if (!html.includes(" / ")) return [];
  const terms = [];
  let start = 0;
  let depth = 0;
  // Only divide text outside the inline elements emitted by applyInlineMarkdown.
  for (const match of html.matchAll(/<[^>]+>| \/ /g)) {
    const token = match[0];
    if (token === " / ") {
      if (depth === 0) {
        terms.push(html.slice(start, match.index));
        start = match.index + token.length;
      }
    } else if (token.startsWith("</")) depth--;
    else if (token !== "<wbr>") depth++;
  }
  if (terms.length) terms.push(html.slice(start));
  return terms;
}

function tableCellContent(value) {
  const literal = /^`[^`]+`$/u.test(value);
  let html = applyInlineMarkdown(value, "table");
  // Measure the label a reader sees. Each escaped character counts once.
  const visible = html.replace(/<[^>]+>/g, "").replace(/&(?:amp|lt|gt|quot|#39);/g, "x");
  const parts = tableComparisonTerms(html);
  if (parts.length) {
    html = parts
      .map(
        (part, index) =>
          `<span class="note-detail__table-term">${part}${index < parts.length - 1 ? " /" : ""}</span>`,
      )
      .join(" ");
  }
  // Reserve room for a phrase in the prose columns of wide comparisons.
  const prose = !literal && !parts.length && /\S+(?:\s+\S+){3}/u.test(visible);
  const compact = /^\S{1,10}$/u.test(visible);
  const kind = compact ? " note-detail__cell--compact" : prose ? " note-detail__cell--prose" : "";
  return `<span class="note-detail__cell${kind}">${html}</span>`;
}

function renderTable(tableLines, tableNumber) {
  if (tableLines.length < 2 || !isTableSeparatorLine(tableLines[1])) {
    return renderParagraph(tableLines);
  }

  const separators = parseTableCells(tableLines[1]);
  const marker = "<!-- row-header -->";
  const columns = parseTableCells(tableLines[0]).map((header, index) => {
    const marked = header.endsWith(marker);
    const label = marked ? header.slice(0, -marker.length).trimEnd() : header;
    const separator = separators[index] || "";
    const align = separator.endsWith(":") ? (separator.startsWith(":") ? "center" : "end") : "";
    return {
      label,
      rowHeader: marked && label.length > 0,
      attrs: align ? ` data-align="${align}"` : "",
    };
  });
  // Native scope covers a leading row header. Explicit references also associate
  // cells to its left, or with both parts of a compound case.
  const explicit = columns.slice(1).some((column) => column.rowHeader);
  const columnId = (index) => `note-table:${tableNumber}:c${index}`;
  const head = columns
    .map((column, index) => {
      const id = explicit ? ` id="${columnId(index)}"` : "";
      return `<th scope="col"${id}${column.attrs}>${tableCellContent(column.label)}</th>`;
    })
    .join("");
  const rows = tableLines
    .slice(2)
    .map((line, row) => {
      const cells = parseTableCells(line);
      const rowKeys = cells.map((value, index) =>
        columns[index]?.rowHeader && value ? `${columnId(index)}:r${row}` : "",
      );
      const rowHeaders = rowKeys.filter(Boolean);
      const body = cells
        .map((value, index) => {
          const column = columns[index];
          const key = rowKeys[index];
          const tag = key ? "th" : "td";
          let attrs = key ? ' scope="row"' : "";
          if (explicit) {
            if (key) attrs += ` id="${key}"`;
            const headers = [...(column ? [columnId(index)] : []), ...(key ? [] : rowHeaders)];
            if (headers.length) attrs += ` headers="${headers.join(" ")}"`;
          }
          return `<${tag}${attrs}${column?.attrs || ""}>${tableCellContent(value)}</${tag}>`;
        })
        .join("");
      return `<tr>${body}</tr>`;
    })
    .join("");
  return `<div class="note-detail__table-wrap"><table class="note-detail__table"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderHeading(text, level) {
  const id = slugifyHeading(text);
  return {
    html: `<h${level} id="${id}">${applyInlineMarkdown(text, "heading")}</h${level}>`,
    outlineItem: { id, text, level },
  };
}

function parseSetextHeading(lines, index) {
  if (index >= lines.length - 1) {
    return null;
  }

  const textLine = lines[index].replaceAll("\u200b", "");
  const markerLine = lines[index + 1].replaceAll("\u200b", "");

  if (!textLine.trim() || textLine.trim().startsWith("#")) {
    return null;
  }

  if (/^=+\s*$/.test(markerLine.trim())) {
    return {
      level: 1,
      text: textLine.trim(),
      consumedLines: 2,
    };
  }

  if (/^-+\s*$/.test(markerLine.trim())) {
    return {
      level: 2,
      text: textLine.trim(),
      consumedLines: 2,
    };
  }

  return null;
}

function renderMarkdown(markdown, options = {}) {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  const sections = [];
  const outline = [];
  let paragraphLines = [];
  let listItems = [];
  let orderedItems = [];
  let tableLines = [];
  let tableNumber = 0;
  let codeLines = [];
  let inCodeBlock = false;
  let codeFenceLabel = "";
  let currentSectionParts = [];

  function pushBlock(html) {
    currentSectionParts.push(html);
  }

  function flushSection() {
    if (currentSectionParts.length === 0) {
      return;
    }

    sections.push(
      `<section class="note-detail__section">${currentSectionParts.join("")}</section>`,
    );
    currentSectionParts = [];
  }

  function flushParagraph() {
    if (paragraphLines.length === 0) {
      return;
    }

    pushBlock(renderParagraph(paragraphLines));
    paragraphLines = [];
  }

  function flushLists() {
    if (listItems.length > 0) {
      pushBlock(renderList(listItems, false));
      listItems = [];
    }

    if (orderedItems.length > 0) {
      pushBlock(renderList(orderedItems, true));
      orderedItems = [];
    }
  }

  function flushTable() {
    if (tableLines.length === 0) {
      return;
    }

    pushBlock(renderTable(tableLines, ++tableNumber));
    tableLines = [];
  }

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const normalizedLine = line.replaceAll("\u200b", "");

    if (normalizedLine.startsWith("```")) {
      flushParagraph();
      flushLists();
      flushTable();

      if (inCodeBlock) {
        pushBlock(renderCodeBlock(codeLines, codeFenceLabel));
        codeLines = [];
        inCodeBlock = false;
        codeFenceLabel = "";
      } else {
        inCodeBlock = true;
        codeFenceLabel = normalizedLine.slice(3).trim();
      }

      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    const figure = renderSvgFigure(normalizedLine);
    if (figure) {
      flushParagraph();
      flushLists();
      flushTable();
      pushBlock(figure);
      continue;
    }

    const setextHeading = parseSetextHeading(lines, index);

    if (setextHeading) {
      flushParagraph();
      flushLists();
      flushTable();
      flushSection();

      const renderedHeading = renderHeading(setextHeading.text, setextHeading.level);

      if (
        setextHeading.level === 1 &&
        options.primaryTitle &&
        setextHeading.text === options.primaryTitle
      ) {
        index += setextHeading.consumedLines - 1;
        continue;
      }

      if (setextHeading.level >= 2) {
        outline.push(renderedHeading.outlineItem);
      }

      pushBlock(renderedHeading.html);
      index += setextHeading.consumedLines - 1;
      continue;
    }

    if (!normalizedLine.trim()) {
      flushParagraph();
      flushLists();
      flushTable();
      continue;
    }

    if (
      isTableRowLine(normalizedLine) ||
      (tableLines.length > 0 && isTableSeparatorLine(normalizedLine))
    ) {
      flushParagraph();
      flushLists();
      tableLines.push(normalizedLine);
      continue;
    }

    flushTable();

    const headingMatch = normalizedLine.match(/^(#{2,6})\s+(.+)$/);

    if (headingMatch) {
      flushParagraph();
      flushLists();
      flushTable();
      flushSection();

      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();

      if (level === 1 && options.primaryTitle && text === options.primaryTitle) {
        continue;
      }

      const renderedHeading = renderHeading(text, level);

      if (level >= 2 && level <= 4) {
        outline.push(renderedHeading.outlineItem);
      }
      pushBlock(renderedHeading.html);
      continue;
    }

    const numberedBoldHeadingMatch = normalizedLine.match(
      /^(?:[0-9]+(?:\)|️⃣)?\s*)?\*\*(.+?)\*\*$/u,
    );

    // Older language notes use bold-only blocks as headings. A bold continuation
    // of an existing paragraph is emphasis and belongs in that paragraph.
    if (
      numberedBoldHeadingMatch &&
      (!paragraphLines.length || !normalizedLine.startsWith("**")) &&
      !numberedBoldHeadingMatch[1].trim().startsWith("-")
    ) {
      flushParagraph();
      flushLists();
      flushTable();
      flushSection();

      const text = numberedBoldHeadingMatch[1].trim();
      const renderedHeading = renderHeading(text, 2);

      outline.push(renderedHeading.outlineItem);
      pushBlock(renderedHeading.html);
      continue;
    }

    const boldQuestionMatch = normalizedLine.match(/^\*\*-\s*(.+?)\*\*$/u);

    if (boldQuestionMatch) {
      flushParagraph();
      flushLists();
      flushTable();
      const text = boldQuestionMatch[1].trim();
      const renderedHeading = renderHeading(text, 3);

      outline.push(renderedHeading.outlineItem);
      pushBlock(renderedHeading.html);
      continue;
    }

    const vocabHeadingMatch = normalizedLine.match(/^▪️\s*(.+)$/u);

    if (vocabHeadingMatch) {
      flushParagraph();
      flushLists();
      flushTable();
      const text = vocabHeadingMatch[1].trim();
      const renderedHeading = renderHeading(text, 3);

      outline.push(renderedHeading.outlineItem);
      pushBlock(renderedHeading.html);
      continue;
    }

    if (normalizedLine.startsWith(":")) {
      flushParagraph();
      flushLists();
      flushTable();
      pushBlock(renderParagraph([normalizedLine.replace(/^:\s*/, "").trim()]));
      continue;
    }

    if (normalizedLine.startsWith("💡")) {
      flushParagraph();
      flushLists();
      flushTable();
      pushBlock(
        `<aside class="note-detail__callout"><p>${applyInlineMarkdown(normalizedLine.trim())}</p></aside>`,
      );
      continue;
    }

    if (normalizedLine.trim() === "---") {
      continue;
    }

    if (normalizedLine.startsWith("> ")) {
      flushParagraph();
      flushLists();
      flushTable();
      pushBlock(
        `<blockquote class="note-detail__lead-quote"><p>${applyInlineMarkdown(
          normalizedLine.replace(/^>\s+/, ""),
        )}</p></blockquote>`,
      );
      continue;
    }

    if (normalizedLine.match(/^\d+\.\s+/)) {
      flushParagraph();
      orderedItems.push(normalizedLine.replace(/^\d+\.\s+/, ""));
      continue;
    }

    if (normalizedLine.match(/^[-+]\s*/)) {
      flushParagraph();
      listItems.push(normalizedLine.replace(/^[-+]\s*/, ""));
      continue;
    }

    if (normalizedLine.startsWith("# ")) {
      continue;
    }

    paragraphLines.push(normalizedLine);
  }

  flushParagraph();
  flushLists();
  flushTable();
  flushSection();

  return {
    html:
      sections.length > 0
        ? sections.join("")
        : '<p class="note-detail__empty">This note does not contain readable markdown content yet.</p>',
    outline,
  };
}

function normalizeNotePath(notePath) {
  return String(notePath || "").replace(/^CATEGORIES\//, "NOTES/");
}

async function loadNoteData(notePath, fetchPrefix = "") {
  const normalizedNotePath = normalizeNotePath(notePath);
  // The index stores filenames. Encode each segment only at the fetch boundary.
  const source = normalizedNotePath.startsWith("NOTES/")
    ? normalizedNotePath.split("/").map(encodeURIComponent).join("/")
    : normalizedNotePath;
  const resolvedPath = /^(?:[a-z]+:)?\//i.test(normalizedNotePath)
    ? normalizedNotePath
    : `${fetchPrefix || window.ArchiveRoutes?.siteRoot?.() || ""}${source}`;
  const response = await fetch(resolvedPath);

  if (!response.ok) {
    throw new Error(`Unable to load note: ${normalizedNotePath}`);
  }

  const markdown = await response.text();
  const fallbackTitle = titleFromPath(normalizedNotePath);
  const { attributes, body } = parseFrontmatter(markdown);
  const title = attributes.title || fallbackTitle;

  return {
    path: normalizedNotePath,
    attributes,
    body,
    title,
    summary: attributes.summary || extractSummary(body, fallbackTitle),
    tags: Array.isArray(attributes.tags) ? attributes.tags : [],
    references: extractReferences(body),
    rendered: renderMarkdown(body, { primaryTitle: title }),
  };
}

function noteListTitle(scope) {
  return scope ? `${scope} notes | Chocheetah` : "Notes | Chocheetah";
}

// Static entries and in-page openings must wrap the same way before the body is ready.
function renderReaderMetadata(doc, { title, summary, created, tags }, viewMode) {
  const heading = doc.getElementById("note-title");
  const description = doc.getElementById("note-summary");
  heading.innerHTML = titleMarkup(title);
  heading.lang = /[가-힣]/.test(title) ? "ko" : "en";
  description.innerHTML = summaryMarkup(summary);
  description.lang = /[가-힣]/.test(summary) ? "ko" : "en";
  doc.getElementById("note-published").textContent = created || "Not set";
  const labels = doc.getElementById("note-tags");
  // Keep existing links mounted when Markdown confirms the preview, including keyboard focus.
  if (!tags.length) {
    labels.textContent = "No tags";
    return;
  }
  if (labels.childElementCount !== tags.length) labels.replaceChildren();
  tags.forEach((tag, index) => {
    const link = labels.children[index] || doc.createElement("a");
    link.className = "note-tag";
    if (viewMode) link.dataset.notesRoute = "";
    link.setAttribute("href", window.ArchiveRoutes.buildPathForState({ tag, viewMode }));
    link.textContent = window.ArchiveTaxonomy.displayName(tag);
    if (!link.parentNode) labels.append(link);
  });
}

function noteBreadcrumbMarkup({ category, collection }) {
  const routes = window.ArchiveRoutes;
  const { ICONS, renderIcon } = window.AppIcons;
  return `
<span class="note-detail__breadcrumb-rule" aria-hidden="true"></span>
<a href="${routes.buildCategoryPath(category)}" data-note-breadcrumb="category" data-category="${escapeHtml(category)}">${escapeHtml(category)}</a>
${renderIcon(ICONS.navigation.breadcrumb)}
<a href="${routes.buildCollectionPath(category, collection)}" data-note-breadcrumb="collection" data-category="${escapeHtml(category)}" data-collection="${escapeHtml(collection)}">${escapeHtml(window.ArchiveTaxonomy.displayName(collection))}</a>`;
}

function noteNavigationMarkup(previous, next) {
  function neighbor(label, note) {
    const className = "note-detail__nav note-detail__nav--" + label.toLowerCase();
    const caption = `<span class="note-detail__nav-label">${label}</span>`;
    if (!note) {
      return `<div class="${className} note-detail__nav--disabled">${caption}<span class="note-detail__nav-title">None</span></div>`;
    }
    const href = window.ArchiveRoutes.buildNoteDetailPath(note);
    return `<a class="${className}" href="${href}" data-note-nav="${note.id}">${caption}<span class="note-detail__nav-title">${escapeHtml(note.title)}</span></a>`;
  }
  return neighbor("Previous", previous) + neighbor("Next", next);
}

function setPageMetadata(doc, url, note, scope) {
  const title = note ? `${note.title} | Chocheetah` : noteListTitle(scope);
  const description =
    note?.summary ||
    (scope
      ? `Browse ${scope} notes in the Chocheetah archive.`
      : "Browse long-term notes in the Chocheetah archive.");
  doc.title = title;
  for (const meta of doc.querySelectorAll(
    'meta[property="og:title"], meta[name="twitter:title"]',
  )) {
    meta.setAttribute("content", title);
  }
  for (const meta of doc.querySelectorAll(
    'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]',
  )) {
    meta.setAttribute("content", description);
  }
  doc
    .querySelector('meta[property="og:type"]')
    .setAttribute("content", note ? "article" : "website");
  doc.querySelector('meta[property="og:url"]').setAttribute("content", url);
  let link = doc.querySelector('link[rel="canonical"]');
  if (!link) {
    link = doc.createElement("link");
    link.rel = "canonical";
    doc.head.append(link);
  }
  link.setAttribute("href", url);
}

window.NoteDetailRenderer = {
  escapeHtml,
  extractReferences,
  renderMarkdown,
  renderReaderMetadata,
  noteBreadcrumbMarkup,
  setPageMetadata,
  noteNavigationMarkup,
  noteListTitle,
  summaryMarkup,
  outlineMarkup: (text) => applyInlineMarkdown(text, "outline"),
  titleMarkup,
  loadNoteData,
  normalizeNotePath,
  shortenReference,
};
