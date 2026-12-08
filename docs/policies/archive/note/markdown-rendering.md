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
- A number written in an outline heading appears in both the article and Contents. For a level-two heading such as `## 1. Prepare inputs`, the reader also preserves the former fragment `#prepare-inputs` if it is available. The alias requires digits followed by a period and whitespace.
- For compatibility, always put a space after the `#` markers.
- Alternate heading syntax using underline markers such as `===` or `---` is supported for level 1 and level 2 headings.

### Paragraphs
- Plain text lines are merged into paragraphs until a block boundary is reached.
- Empty lines break paragraphs.
- For compatibility, keep paragraphs left-aligned and avoid leading spaces or tabs.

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
- Supported fenced code blocks:

~~~~md
```java
System.out.println("hello");
```
~~~~

- The header shows the language, or `Code` for an unlabeled fence. The button uses “Copy code” as its action tooltip and accessible name before copying. It copies the code with its indentation. Wide code scrolls inside a keyboard-focusable region.
- The separate “Copy note” button copies the body Markdown, omitting frontmatter and leading whitespace.
- The shell aliases `bash`, `sh`, `zsh`, `shell`, `console`, and `terminal` use a terminal-style card labeled `Terminal`. The `md` label displays as `Markdown`.
- The renderer applies lightweight syntax highlighting for `bash`-style fences, `java`, `json`, `yml` / `yaml`, `sql`, and `diff`.
- Highlighting is intentionally partial and regex-based rather than full parser-level highlighting.
- Other labels render as generic code cards with the label shown in the header.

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
- Use an absolute HTTP(S) URL for a clickable link in a note body. To link to a section, append `#` and the rendered heading ID to the note’s full ID-based URL. For example, `## 1. Prepare inputs` adds `#1-prepare-inputs`. Choosing the section in Contents moves focus there and leaves the address bar as it was. Relative Markdown paths and fragment-only links display as text.
- The References control collects each distinct HTTP(S) destination from the raw body, including recognized URLs in code examples. For article links, a label can contain balanced brackets, as in `[[Spring] guide](https://example.com/guide)`. Underscores and balanced parentheses in a URL, including method anchors such as `#afterCompletion(int)`, stay intact. A raw URL ends before surrounding sentence punctuation or an unmatched closing parenthesis.
- Backticks preserve literal underscores and asterisks in inline code, including identifiers such as `retry_exponential_backoff`.
- Prefer asterisk-based emphasis when compatibility matters.
- Combined emphasis such as bold-plus-italic is supported in the basic triple-marker form shown above.

### Tables
- Supported basic pipe tables:

```md
| Column | Meaning |
| --- | --- |
| A | First value |
| B | Second value |
```

- Header alignment markers such as `:---`, `---:`, or `:---:` are tolerated by parsing, but the current renderer does not apply alignment-specific styles.
- Keep each row on one line with a pipe at each end. Every interior pipe starts a new cell, even inside backticks or after a backslash. Put expressions containing a literal pipe in an example below the table.
- Wide tables scroll inside their own keyboard-focusable region.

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
  - images
  - HTML blocks
  - footnotes
  - definition lists
  - reliable nested or multi-paragraph blockquote behavior
  - broad language-aware code highlighting beyond the current lightweight `bash` / `java` / `json` / `yml` / `yaml` / `sql` / `diff` support
  - table cell alignment styling
  - multi-line table cells

## Authoring Guidance
- Prefer simple, explicit Markdown.
- Use frontmatter `summary` instead of relying on body extraction when the note matters for browse quality.
- Use `##`, `###`, and `####` headings for structure that should appear in the reading outline.
- Keep tables simple and single-line per row.
- Use fenced code blocks in the note body when you want terminal-style or code-card presentation in the reading view.
- Prefer ` ```bash ` or a similar shell label for command snippets that should look like terminal examples.
- Avoid depending on advanced GitHub-specific Markdown features unless the renderer is upgraded first.

## Compatibility Rule
- If rendering behavior changes in `assets/js/note/detail-renderer.js`, update this document in the same change.
- If note authoring guidance changes, update [note-data-contract.md](./note-data-contract.md) only when the change affects note structure or metadata expectations.
