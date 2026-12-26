# Self-hosted archive fonts

The runtime declares these faces in [tokens.css](../css/tokens.css). The site entry pages use the same local files. [Library fonts](../css/library-fonts.css) use optional text faces on Home, Notes, About and Privacy to avoid late swaps. They request the full variable font for Hangul. Home embeds the shell symbol subset in the generated HTML. Notes, About and Privacy preload the shared subset.

| Family | Role | Files and license |
| --- | --- | --- |
| Satoshi | Signature, collection headings and note titles, in regular and bold | `Satoshi-Regular.woff2`, `Satoshi-Bold.woff2`, [Fontshare Free Font License](FFL.txt) |
| Archive Latin / Pretendard Variable | A Latin and punctuation subset of the same variable face, with the full original for Korean and other characters | `archive-latin.woff2`, `PretendardVariable.woff2`, [SIL Open Font License 1.1](Pretendard-OFL.txt) |
| Material Symbols Outlined | The shell downloads the glyphs in the shared icon registry | `shell-symbols.woff2`, original `material-symbols.woff2`, [Apache License 2.0](material-symbols-LICENSE.txt) |

The Satoshi files came from the official Fontshare family download on April 25, 2026. The Library Pair study supplied the unmodified Pretendard and Material Symbols webfonts and their accompanying licenses. Keep each license alongside its font when distributing the site. [Satoshi at Fontshare](https://www.fontshare.com/fonts/satoshi) · [Pretendard upstream](https://github.com/orioncactus/pretendard) · [Google Material Symbols](https://github.com/google/material-design-icons)

The two smaller files are generated once and served as static assets. After changing the [icon registry](../js/shared/icons.js) or replacing an original font, run `python3 scripts/subset-shell-fonts.py` with FontTools and Brotli installed. Then run `npm run generate:notes` to refresh the copy of the symbols in Home. The subset script preserves variable weights, symbol ligatures and license records, and renames the derivative Latin family in line with the original's reserved font name.

Each registered shell symbol also maps a single Unicode character to its Material outline. For example, the copy control contains ⧉. While the font is loading or if its request fails, system fonts can display that character in the same box. The original ligatures remain available to cached pages.
