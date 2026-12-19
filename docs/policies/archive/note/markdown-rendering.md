# Markdown Rendering Rules

## Purpose
- Document how note body Markdown is rendered by the current static runtime.
- Keep rendering behavior explicit for note authors and future runtime changes.
- Provide one owner document for supported syntax, known limitations, and compatibility expectations.

## Scope
- This document covers the note body renderer used by the published site.
- It does not define note metadata. Frontmatter and archive index expectations belong in [note-data-contract.md](./note-data-contract.md).
- It is influenced by the editing and preview expectations seen in tools such as `https://markdownlivepreview.com/`, but it documents this project's actual runtime behavior rather than an external editor's full feature set.

## Reference Standards
- General preview reference:
  - `https://markdownlivepreview.com/`
- Basic syntax reference:
  - `https://www.markdownguide.org/basic-syntax/`
- Use these as authoring references, but treat this document as the owner of what the current runtime actually supports.

## Renderer Owner
- Source file:
  - `assets/js/note/detail-renderer.js`
- Primary styles:
  - `assets/css/note/detail.css`

## General Model
- Notes are stored as Markdown files under `NOTES/`.
- Frontmatter is parsed separately from the body.
- The body is rendered through a lightweight custom renderer, not a full CommonMark or GitHub Flavored Markdown implementation.
- Supported syntax should be treated as an explicit allowlist.

## Supported Syntax

### Headings
- Supported:
  - `## Heading`
  - `### Heading`
  - `#### Heading`
  - `##### Heading`
  - `###### Heading`
- The reader uses the note title as its H1. Body lines beginning with `# ` are skipped. An underlined level-one heading is rendered unless its text matches the supplied primary title.
- Contents includes levels two through four, including underlined level-two headings. Levels five and six appear in the article only.
- A number written in an outline heading appears in both the article and Contents. For a level-two heading such as `## 1. Prepare inputs`, the interactive reader also adds the former fragment `#prepare-inputs` if that ID is available. The alias requires digits followed by a period and whitespace.
- An HTTP(S) link in a heading is clickable in the article. Contents shows its label and moves focus to the heading when selected.
- For compatibility, always put a space after the `#` markers.
- Alternate heading syntax using underline markers such as `===` or `---` is supported for level 1 and level 2 headings.
- In section headings an inline code span takes the heading’s typography. A literal and its attached Korean particle stay together when they fit on a line. Long names can wrap at member, path and identifier boundaries. These break opportunities preserve the spelling, copied text and fragment target. Body literals and fenced examples keep their own styles.

### Paragraphs
- Plain text lines are merged into paragraphs until a block boundary is reached.
- Empty lines break paragraphs.
- Start paragraphs at the left margin of the Markdown source, without leading spaces or tabs. The reader applies the [responsive text alignment rules](../../design/design-constitution.md#headings-and-reading-rhythm).

### Line Breaks
- A single newline inside a paragraph is rendered as a visible line break.
- This is intentionally simpler than full Markdown processor compatibility rules and does not distinguish between soft line breaks and hard line breaks.
- If a paragraph should remain visually continuous, keep it on one line in the source.

### Lists
- Supported unordered list markers:
  - `- item`
  - `+ item`
- Supported ordered list marker:
  - `1. item`
- Nested lists are not guaranteed to render correctly and should be avoided for now.
- Ordered list items should use the `1. 2. 3.` form for readability and compatibility, even though the renderer does not enforce exact numbering semantics.

### Block Quotes
- Supported:
  - `> quoted text`
- Nested blockquotes and multi-paragraph blockquotes are not guaranteed to render the same way as a full Markdown engine.

### Code Blocks
- Open and close a code block with three backticks at the start of a line. The opening line can name the language. If the closing fence is missing, the reader omits the unfinished block through the end of the note. Tildes and indented fences are outside the supported syntax.

~~~~md
```java
System.out.println("hello");
```
~~~~

- The header shows the language, or `Code` for an unlabeled fence. The button uses “Copy code” as its action tooltip and accessible name before copying. It copies the displayed source with its indentation, quotation marks, zero-width spaces and other literal characters. Internal line breaks use LF. Wide code scrolls inside a keyboard-focusable region.
- The separate “Copy note” button copies the body Markdown, omitting frontmatter and leading whitespace.
- The shell aliases `bash`, `sh`, `zsh`, `shell`, `console`, and `terminal` use a terminal-style card labeled `Terminal`. The `md` label displays as `Markdown`.
- The opening label selects a highlight.js language or alias. The site loads the relevant grammar and its embedded languages locally. The grammar classifies source text, and the Notes stylesheet gives those classes their One Dark colors in both appearances. Rust, JavaScript, TSX, Go, Java and SQL therefore share a palette. Which names receive a color depends on what the grammar recognizes from the snippet. IntelliJ can also resolve symbols using the surrounding project. MDX uses Markdown highlighting.
- Java highlighting recognizes keywords, annotations, conventional capitalized type names, method calls and method references. Quoted strings, text blocks and comments retain their literal contents.
- The Notes grammar also highlights Bash options such as `--help` and keeps an apostrophe inside an unquoted YAML value such as `Class of '83` from coloring the following lines as part of a quoted string.
- The reader selects one syntax per `http` or `https` fence. A first request line such as `GET /products/_search` selects Kibana Console syntax when it stands alone, precedes another Console request, or introduces a JSON object or array. The reader highlights the method, path and JSON, including each line of a `_bulk` body. Put examples with HTTP headers or versioned requests and responses in a separate fence to use the standard HTTP grammar.
- An unknown or missing label displays plain source on the same background. Source is available to read and copy while a grammar loads or if it fails.

### Inline Formatting
- Supported:
  - `**bold**`
  - `__bold__`
  - `*italic*`
  - `_italic_`
  - `***bold and italic***`
  - `___bold and italic___`
  - `` `inline code` ``
  - `[label](https://example.com)`
  - raw `https://example.com` links
- Use an absolute HTTP(S) URL for a clickable link in a note body. To link to a section, append `#` and the rendered heading ID to the note’s full slug-based URL. For example, `## 1. Prepare inputs` adds `#1-prepare-inputs`. In the static article, Contents links use these fragments. Once the interactive reader loads, selecting a section moves focus to the heading and keeps the address bar as it was. Relative Markdown paths and fragment-only links in the note body display as text.
- The References control collects each distinct HTTP(S) destination from the raw body, including recognized URLs in code examples. For article links, a label can contain balanced brackets, as in `[[Spring] guide](https://example.com/guide)`. Underscores and balanced parentheses in a URL, including method anchors such as `#afterCompletion(int)`, stay intact. A raw URL ends before surrounding sentence punctuation or an unmatched closing parenthesis.
- Backticks preserve literal underscores and asterisks in inline code, including identifiers such as `retry_exponential_backoff`.
- Prefer asterisk-based emphasis when compatibility matters.
- Combined emphasis such as bold-plus-italic is supported in the basic triple-marker form shown above.

### SVG Figures

- Put `![Description](/assets/notes/example.svg)` on its own line to display a repository SVG in the article. Use nonblank plain-text alt text. The first closing bracket ends the description.
- Use a root-relative path under `/assets/` and a lowercase `.svg` extension. Start each path segment with an ASCII letter, digit, hyphen, or underscore. Periods can appear after the first character.
- The figure fits the reading column. Write any visible caption in the surrounding prose. The figure path stays separate from the article's References.

### Tables
- Supported basic pipe tables:

```md
| Algorithm <!-- row-header --> | Comparisons |
| --- | ---: |
| Merge | 5 |
| Insertion | 8 |
```

- The first row supplies column headers. Append `<!-- row-header -->` to each column heading whose values identify the case. Above, the algorithm names the row to which the count belongs. The key can appear anywhere, including the second column. When several fields identify a row together, mark each one. Each data cell is associated with its own column and every marked, nonempty key in its row. An empty key remains a data cell. With no markers, all body cells are ordinary data. The comment is invisible in GitHub Markdown.
- Use `---:` for comparable quantities, `:---:` for centered values, and `---` or `:---` for start alignment. Keep identifiers such as `001` with the text alignment.
- Keep each row on one line with a pipe at each end. Every interior pipe starts a new cell, even inside backticks or after a backslash. Put expressions containing a literal pipe in an example below the table.
- Columns size to their contents. A short key stays on one line when the table frame can fit the key and its cell padding. Sentence-length descriptions wrap. Separate comparisons with a spaced slash, as in `O(n log n) / O(n²)`. Each term can also have its own inline formatting. A slash inside one code literal or link stays part of that literal or link. Place long executable examples below the table with the matching case name.
- A wide comparison scrolls inside a named keyboard-focusable region. When a marked first column takes up at most a quarter of the frame, its populated row headers stay visible during horizontal scrolling. A wider first column scrolls with the table. Tables that fit follow the ordinary reading order.

### Special Project-Specific Patterns
- Standalone bold-only blocks and numbered bold labels can serve as legacy headings. A bold continuation stays in the paragraph. The legacy `**- question**` form creates a level-three heading and outline entry even after paragraph text.
- Lines starting with `▪️` are treated as small heading blocks.
- Lines starting with `:` are rendered as short explanatory paragraphs.
- Lines starting with `💡` are rendered as callout blocks.

These are project-specific conventions, not standard Markdown.

## Frontmatter Rules
- Frontmatter must start at the top of the file using `---`.
- Supported array syntax in frontmatter:

```yml
tags:
  - kafka
  - messaging
```

- Frontmatter parsing is intentionally simple.
- Complex YAML structures, nested objects, and advanced YAML syntax should be avoided.
- Metadata rules and required field order belong in [note-data-contract.md](./note-data-contract.md).

## Known Limitations
- This is not a full CommonMark implementation.
- The renderer currently does not support:
  - nested lists with reliable indentation semantics
  - task lists like `- [ ] item`
  - inline image syntax within paragraphs and image sources outside the SVG figure format above
  - HTML blocks
  - footnotes
  - definition lists
  - reliable nested or multi-paragraph blockquote behavior
  - automatic language detection for unlabeled examples
  - multi-line table cells

## Authoring Guidance
- Prefer simple, explicit Markdown.
- Supply a frontmatter `summary` for new and normalized notes. For a legacy note without one, the generator derives the browse summary from the body. [Note data contract](./note-data-contract.md#generated-data-contract)
- Use `##`, `###`, and `####` headings for structure that should appear in the reading outline.
- Keep tables simple and single-line per row.
- Use fenced code blocks in the note body when you want terminal-style or code-card presentation in the reading view.
- Prefer ` ```bash ` or a similar shell label for command snippets that should look like terminal examples.
- Avoid depending on advanced GitHub-specific Markdown features unless the renderer is upgraded first.

## Renderer checks

| After changing | Run from the repository root | Check |
| --- | --- | --- |
| Fenced code or syntax colors | `node scripts/check-note-code.mjs` | The Notes-only palette link, token classes in language fixtures and a comparison of every indexed note’s fenced examples with its Markdown, including quotes and HTML-sensitive characters |
| Inline links, SVG figures or References | `node scripts/check-note-links.mjs` | Fixtures for body links, figure sources and alt text, and References destinations |
| Heading or table parsing | `node scripts/check-note-tables.mjs` | Fixtures for heading wording and targets, column alignment attributes and explicit row and column header associations |

### Note reading tasks

Open the notes below in the local preview. Keep the note text and the available article width fixed when comparing treatments. Use the project’s typography rules and the shared table checks to judge what renders. [Note reading and typography](../../design/design-constitution.md#note-reading-and-typography) · [Scrollable table frame and fill](../../design/design-evaluation.md#scrollable-table-frame-and-fill)

| Reading task | What to verify on the rendered note |
| --- | --- |
| Compare two rows in *Sorting Algorithms and Stability*. | Find the worst-case time for 병합 and 퀵, then the condition for 병합 to be stable. Follow each value back to its row and column. Inspect actual line breaks in 방식 and 버블, including after horizontal scrolling. |
| Look up a key in *MySQL Index and Query Planning*. | Read `PRI`, `UNI` and `MUL` as whole keys and find which row explains the composite `UNIQUE(category_id, code)` case. Check the rendered header associations in the accessibility tree for both axes when both identify the value. |
| Enter a mixed-script section through Contents. | Follow “3. GROUP BY와 filesort” in the MySQL note. In both appearances, its SQL, Korean particle and plain Latin word should read as one heading, with the next subheading visibly subordinate. Compare it with the inline SQL and fenced example below. Check the exact text, semantic code span, fragment target and focus. At phone width, enlarge the JDBC heading containing `JdbcTemplate.batchUpdate()`. Check that the dot and parentheses remain legible and where the name breaks relative to its Korean particle. |
| Read a sentence-length row label and a paired example. | In *findById vs. getReferenceById*, allow the first-column sentences to wrap and keep the two columns in view when their contents fit at a readable size. In *Batch Writes with JdbcTemplate*, trace each commit boundary from the short result table to its matching call. In *How Much Can You Handle?*, trace one speaking prompt to its vocabulary and example answer. |
| Copy a highlighted example. | Use **Copy code** on a shell command in *JVM DNS Cache TTL*, the SQL predicate in *Storing JSON with JPA and Hibernate*, and a Java call in *findById vs. getReferenceById*. Paste each into plain text and compare it with the fenced source, including quotes, indentation and line breaks. In both appearances, check that types and method calls are distinguishable in the Java example. |

Exercise a wide layout with Contents beside the article, an intermediate layout with Contents above it, and a 320 CSS pixel viewport. Record the actual article width. For each table inspect the header, a compact body label and the longest explanation. Check available cell width after padding and the actual line breaks. Splitting a short key that could fit whole fails even if the page and table both fit. Where the comparison scrolls, reach the far column by keyboard and touch, recover its row and column context, and continue down the surrounding article. A table that fits should keep the ordinary Tab order. Include another note outside these examples when changing a shared style.

In both appearances, check 200% text enlargement, system font fallback and user text-spacing overrides. Test text and icon fonts separately so an icon’s fallback label cannot conceal the source of page overflow. Look for clipped glyphs, covered lines, a lost label or a heading detached from its text. Test a line height of 1.5, spacing after paragraphs of 2em, letter spacing of 0.12em and word spacing of 0.16em together where the writing system uses them. [WCAG guidance on resizing text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) · [WCAG text-spacing test values](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)

Select and copy a numbered, mixed-script heading and compare the plain text with its visible wording, including the space after the number. For tables, include a linked short key, a key outside the first column, and a leading key whose first body row is empty. Follow a value to each header in a compound key. When a narrow comparison keeps its leading key visible during scrolling, check that the far column can still be read.

The reading tasks above can be checked directly in the browser. If a separate reader study is requested, compare the same lookup task across treatments and record time, wrong answers and visual preference separately from the layout observations. In a mobile table study, readers preferred row borders and alternating shading. Measured task times were similar with and without these treatments. [Tensmeyer et al., mobile table readability study](https://research.adobe.com/publication/web-table-formatting-affects-readability-on-mobile-devices/)

## Compatibility Rule
- If rendering behavior changes in `assets/js/note/detail-renderer.js`, update this document in the same change.
- If note authoring guidance changes, update [note-data-contract.md](./note-data-contract.md) only when the change affects note structure or metadata expectations.
