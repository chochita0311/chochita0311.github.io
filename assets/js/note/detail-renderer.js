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
  for (let match; (match = starts.exec(text));) {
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

function shortenReference(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    const path = parsed.pathname.replace(/\/+$/, "");

    if (!path || path === "/") {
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

function normalizeCodeFenceLabel(rawLabel) {
  if (!rawLabel) {
    return "";
  }

  return rawLabel.trim().toLowerCase();
}

const shellLabels = ["bash", "sh", "zsh", "shell", "console", "terminal"];

function getCodeBlockPresentation(label) {
  const normalized = normalizeCodeFenceLabel(label);

  if (shellLabels.includes(normalized)) {
    return {
      label: "Terminal",
      variantClass: " note-detail__code-block--terminal",
    };
  }

  if (!normalized) {
    return {
      label: "Code",
      variantClass: "",
    };
  }

  return {
    label: normalized === "md" ? "Markdown" : normalized.toUpperCase(),
    variantClass: "",
  };
}

function tokenPattern(tokens, flags = "g") {
  const alternatives = Object.entries(tokens).map(([kind, regex]) => `(?<${kind}>${regex.source})`);
  return new RegExp(alternatives.join("|"), flags);
}

const javaKeywords = new Set(
  (
    "abstract assert boolean break byte case catch char class const continue default do double " +
    "else enum extends final finally float for goto if implements import instanceof int interface " +
    "long native new package private protected public record return sealed short static strictfp " +
    "super switch synchronized this throw throws transient try void volatile while permits var " +
    "yield null true false"
  ).split(" "),
);

const quotedPair = /"(?:\\[\s\S]|[^"\\])*"|'(?:''|[^'])*'/;
const decimalNumber = /-?\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?\b/;
const hashComment = /(?:^|[ \t])#[^\n]*/;
const tokenPatterns = {
  java: tokenPattern(
    {
      comment: /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/,
      string: /"""(?:\\[\s\S]|(?!""")[\s\S])*(?:"""|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/,
      annotation: /@[\p{ID_Start}$_][\p{ID_Continue}$]*/u,
      number:
        /\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?)[lLfFdD]?/,
      identifier: /[\p{ID_Start}$_][\p{ID_Continue}$]*/u,
    },
    "gu",
  ),
  bash: tokenPattern(
    {
      comment: hashComment,
      plain: /\\[\s\S]/,
      string: quotedPair,
      keyword:
        /\b(?:if|then|else|fi|for|in|do|done|case|esac|while|function|export|local|unset|return|source)\b/,
      attr: /(?:^|[ \t])--?[a-zA-Z0-9-]+/,
      variable: /\$\w+|\$\{[^}\n]+\}/,
    },
    "gm",
  ),
  json: tokenPattern({
    attr: /"(?:\\.|[^"\\\n])*"(?=\s*:)/,
    string: /"(?:\\.|[^"\\\n])*"?/,
    number: decimalNumber,
    keyword: /\b(?:true|false|null)\b/,
  }),
  yaml: tokenPattern(
    {
      comment: hashComment,
      string: quotedPair,
      attr: /^[ \t]*[\w.-]+(?=[ \t]*:)/,
      keyword: /\b(?:true|false|null|yes|no|on|off)\b/,
      number: decimalNumber,
      // Keep a plain scalar together up to a comment, flow delimiter or line end.
      // Its later words can start with a literal quote. A standalone dash starts a list.
      plain: /[-?](?=\s|$)|[^\s[\]{},:#'"](?:[^\s[\]{},:]|[ \t]+(?=[^\s[\]{},:#]))*/,
    },
    "gm",
  ),
  sql: tokenPattern(
    {
      comment: /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/,
      string: /'(?:''|\\[\s\S]|[^'\\])*'?/,
      keyword:
        /\b(?:SELECT|FROM|WHERE|GROUP|BY|ORDER|HAVING|LIMIT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AS|AND|OR|NOT|NULL|IS|IN|LIKE|EXISTS|DISTINCT|CREATE|ALTER|DROP|TABLE|INDEX|VIEW|UNION|ALL)\b/,
      number: decimalNumber,
    },
    "gi",
  ),
};

function javaIdentifierKind(token, preceding, code, end) {
  if (javaKeywords.has(token)) return "keyword";
  if (/^\p{Lu}/u.test(token)) return "type";
  if (/::\s*$/u.test(preceding) || /^\s*\(/u.test(code.slice(end))) return "method";
}

function highlightCode(code, label) {
  const normalized = normalizeCodeFenceLabel(label);
  if (normalized === "diff") {
    return escapeHtml(code)
      .replace(/^(\+.*)$/gm, '<span class="note-detail__code-diff-add">$1</span>')
      .replace(/^(-.*)$/gm, '<span class="note-detail__code-diff-remove">$1</span>')
      .replace(/^(@@.*)$/gm, '<span class="note-detail__code-diff-meta">$1</span>');
  }
  const language = shellLabels.includes(normalized)
    ? "bash"
    : normalized === "yml"
      ? "yaml"
      : normalized;
  if (!Object.hasOwn(tokenPatterns, language)) return escapeHtml(code);

  // Match source text once. Escaping and markup belong exclusively to the output.
  let html = "";
  let end = 0;
  for (const match of code.matchAll(tokenPatterns[language])) {
    const preceding = code.slice(end, match.index);
    const token = match[0];
    end = match.index + token.length;
    const group = Object.keys(match.groups).find((kind) => match.groups[kind] !== undefined);
    const kind = group === "identifier" ? javaIdentifierKind(token, preceding, code, end) : group;
    const literal = escapeHtml(token);
    html += escapeHtml(preceding);
    html +=
      kind && kind !== "plain"
        ? `<span class="note-detail__code-${kind}">${literal}</span>`
        : literal;
  }
  return html + escapeHtml(code.slice(end));
}

function renderCodeBlock(lines, label = "") {
  const presentation = getCodeBlockPresentation(label);
  const escapedLabel = escapeHtml(presentation.label);
  const highlightedCode = highlightCode(lines.join("\n"), label);

  return `
    <figure class="note-detail__code-block${presentation.variantClass}">
      <figcaption class="note-detail__code-header">
        <span class="note-detail__code-label">${escapedLabel}</span>
        <button type="button" class="code-copy" aria-label="Copy code" title="Copy code">${window.AppIcons.renderIcon(window.AppIcons.ICONS.actions.copy)}</button>
      </figcaption>
      <pre class="note-detail__code"><code>${highlightedCode}</code></pre>
    </figure>
  `;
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

    const numberedBoldHeadingMatch = normalizedLine.match(/^(?:[0-9]+(?:\)|️⃣)?\s*)?\*\*(.+?)\*\*$/u);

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
  const resolvedPath = /^(?:[a-z]+:)?\//i.test(normalizedNotePath)
    ? normalizedNotePath
    : `${fetchPrefix || window.ArchiveRoutes?.siteRoot?.() || ""}${normalizedNotePath}`;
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

window.NoteDetailRenderer = {
  escapeHtml,
  summaryMarkup,
  outlineMarkup: (text) => applyInlineMarkdown(text, "outline"),
  titleMarkup,
  loadNoteData,
  normalizeNotePath,
  shortenReference,
};
