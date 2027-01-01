#!/usr/bin/env python3
"""Extract original section headings from an authorized USX/USFM ZIP.

Usage: python3 scripts/import-headings.py ARCHIVE VERSION [MATCHING_VPL_ZIP]
The existing book/verse JSON is never rewritten. Include only real section
headings and acrostic labels; no footnotes, references, Psalm superscriptions,
speaker labels, or trailing epistle postscripts. Verify anchors against the
existing text and, when supplied, the source's matching verse-per-line export.
"""
import hashlib
import importlib.util
import json
import pathlib
import re
import sys
import xml.etree.ElementTree as ET
import zipfile

spec = importlib.util.spec_from_file_location("import_bible", pathlib.Path(__file__).with_name("import-bible.py"))
bible = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bible)

STYLE = re.compile(r"(?:s[1-4]?|ms[1-3]?|qa)")
MARKER = re.compile(r"^\\([a-z0-9]+)\s*(.*)$")

def plain_usfm(value):
    value = re.sub(r"\\(?:f|x)\s.*?\\(?:f|x)\*", "", value)
    value = re.sub(r"\\\+?w\s+([^|]+)\|[^\\]*\\\+?w\*", r"\1", value)
    value = re.sub(r"\\\+?[a-z0-9]+\*?\s?", "", value)
    return bible.clean(value)

def plain_usx(node):
    chunks = [node.text or ""]
    for child in node:
        if child.tag != "note":
            chunks.append(plain_usx(child))
        chunks.append(child.tail or "")
    return "".join(chunks)

def parse_markers(events):
    chapter = None
    pending = []
    result = {}
    for marker, value in events:
        if marker == "c":
            chapter = int(value.split()[0])
            pending = []  # headings after the last verse are not section starts
        elif chapter is not None and STYLE.fullmatch(marker):
            if value.strip():
                pending.append((marker, value.strip()))
        elif marker == "v" and pending:
            # Verse ranges are anchored at the first verse of the actual source.
            match = re.match(r"\d+", value)
            if not match:
                raise ValueError(f"Unrecognized verse {value}")
            n = int(match[0])
            result.setdefault(chapter, []).extend([[n, text, style] for style, text in pending])
            pending = []
    return result

def read_headings(z):
    books = {}
    for name in z.namelist():
        if name.lower().endswith(".usx"):
            root = ET.fromstring(z.read(name))
            code = root.find("book").get("code")
            events = []
            for node in root.iter():
                if node.tag == "chapter" and node.get("number"):
                    events.append(("c", node.get("number")))
                elif node.tag == "verse" and node.get("number"):
                    events.append(("v", node.get("number")))
                elif node.tag == "para" and STYLE.fullmatch(node.get("style", "")):
                    events.append((node.get("style"), bible.clean(plain_usx(node))))
        elif name.lower().endswith(".usfm"):
            lines = z.read(name).decode("utf-8-sig").splitlines()
            code = next((line.split()[1] for line in lines if line.startswith("\\id ")), None)
            events = []
            for line in lines:
                match = MARKER.match(line)
                if not match:
                    continue
                marker, value = match.groups()
                events.append((marker, plain_usfm(value) if STYLE.fullmatch(marker) else value))
        else:
            continue
        if code in bible.CODES:
            if code in books:
                raise ValueError(f"Duplicate book {code}")
            books[code] = parse_markers(events)
    if set(books) != set(bible.CODES):
        raise ValueError(f"Missing canonical books: {set(bible.CODES) - set(books)}")
    return books

def source_verses(z):
    vpl = next((n for n in z.namelist() if n.endswith("_vpl.txt")), None)
    if not vpl:
        return bible.read_usx(z)
    # Some WEB exports include non-canonical books, which this reader excludes.
    result = {}
    for line in z.read(vpl).decode("utf-8-sig").splitlines():
        match = bible.LINE.fullmatch(line)
        if not match:
            raise ValueError("Invalid VPL row")
        code, ch, n, text = match.groups()
        code = bible.ALIASES.get(code, code)
        if code in bible.CODES:
            bible.append(result, code, int(ch), int(n), bible.clean(text))
    return result

def run(archive, version, vpl_archive=None):
    if not re.fullmatch(r"[a-z0-9-]+", version):
        raise ValueError("Invalid version directory")
    out = bible.ROOT / "public/bible" / version
    with zipfile.ZipFile(archive) as z:
        headings = read_headings(z)
        usx = any(n.lower().endswith(".usx") for n in z.namelist())
        verses = source_verses(z) if usx else None
    if vpl_archive:
        with zipfile.ZipFile(vpl_archive) as z:
            verses = source_verses(z)
    results = {}
    for i, code in enumerate(bible.CODES):
        local = json.loads((out/f"{i}.json").read_text())
        for ch, rows in headings[code].items():
            target = dict(local[ch-1])
            for n, text, style in rows:
                if n not in target:
                    raise ValueError(f"Missing local anchor {code} {ch}:{n}")
                if not text or "\\" in text:
                    raise ValueError(f"Invalid heading at {code} {ch}:{n}")
                if verses is None or dict(verses[code][ch]).get(n) != target[n]:
                    raise ValueError(f"Unverified source text at {code} {ch}:{n}")
            results.setdefault(str(i), {})[str(ch)] = rows
    count = sum(len(rows) for chapters in results.values() for rows in chapters.values())
    if count:
        (out/"headings.json").write_text(json.dumps(results, ensure_ascii=False, separators=(",", ":"))+"\n", encoding="utf-8")
    print(version, count, "headings", "archive SHA-256", hashlib.sha256(pathlib.Path(archive).read_bytes()).hexdigest())

if __name__ == "__main__":
    run(*sys.argv[1:])
