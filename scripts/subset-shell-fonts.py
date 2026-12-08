"""Build the static shell fonts from the licensed originals and the site icon registry."""

import re
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont


ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "assets/fonts"


def write_subset(font, filename, codepoints):
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    selected = subset.Subsetter(options=options)
    selected.populate(unicodes=codepoints)
    selected.subset(font)
    font.save(FONTS / filename)


def shell_icons():
    registry = (ROOT / "assets/js/shared/icons.js").read_text()
    semantic_keys, symbol_map = registry.split("const glyphs = {")
    names = set(re.findall(r':\s*"([a-z0-9_]+)"', semantic_keys))
    fallbacks = dict(re.findall(r'^\s*([a-z0-9_]+): "(.)",', symbol_map.split("};")[0], re.M))
    if set(fallbacks) != names or len(set(fallbacks.values())) != len(names):
        raise ValueError("Each registered Material Symbol needs a distinct fallback character")
    font = TTFont(FONTS / "material-symbols.woff2", recalcTimestamp=False)
    cmap = font.getBestCmap()
    sequences = {tuple(cmap[ord(char)] for char in name): name for name in names}
    found = {}
    # Keep the exact registered ligatures. Subsetting the alphabet alone would retain
    # thousands of other icon names formed from the same letters.
    for lookup in font["GSUB"].table.LookupList.Lookup:
        for table in lookup.SubTable:
            table = getattr(table, "ExtSubTable", table)
            for first, ligatures in list(getattr(table, "ligatures", {}).items()):
                keep = []
                for ligature in ligatures:
                    name = sequences.get((first, *ligature.Component))
                    if name:
                        keep.append(ligature)
                        found[name] = ligature.LigGlyph
                if keep:
                    table.ligatures[first] = keep
                else:
                    del table.ligatures[first]
    if not names or names != found.keys():
        raise ValueError(f"Unresolved icon names: {names - found.keys()}")
    aliases = {ord(fallbacks[name]): glyph for name, glyph in found.items()}
    for table in font["cmap"].tables:
        if table.isUnicode() and table.format in (4, 12):
            table.cmap.update(aliases)
    # Retain ligatures for cached pages that still contain their spelled-out names.
    alphabet = {ord(char) for name in names for char in name}
    write_subset(font, "shell-symbols.woff2", alphabet | aliases.keys())


def latin_text():
    font = TTFont(FONTS / "PretendardVariable.woff2", recalcTimestamp=False)
    # The original reserves its family name. Rename the derivative and its named
    # instances, retaining the copyright, trademark, credits and license records.
    family_ids = {1, 3, 4, 6, 16, 25}
    family_ids.update(instance.postscriptNameID for instance in font["fvar"].instances)
    for name in font["name"].names:
        if name.nameID in family_ids:
            value = name.toUnicode().replace("Pretendard Variable", "Archive Latin")
            value = value.replace("PretendardVariable", "ArchiveLatin")
            name.string = value.encode(name.getEncoding())
    ranges = [(0, 0x24F), (0x300, 0x36F), (0x1E00, 0x1EFF), (0x2000, 0x206F),
              (0x20A0, 0x20CF), (0x2100, 0x21FF)]
    points = {code for start, end in ranges for code in range(start, end + 1)}
    write_subset(font, "archive-latin.woff2", points | {0x2212, 0xFEFF, 0xFFFD})


if __name__ == "__main__":
    shell_icons()
    latin_text()
