#!/usr/bin/env python3
"""Turns an eBible.org VPL zip into public/bible/<lang>/<book 0-65>.json.

Each file is a list of chapters; a chapter is a list of [verse number, text].
Usage: python3 -I scripts/import-bible.py <vpl.zip> <pt|en|es>
"""
import json, pathlib, re, sys, zipfile

LINE = re.compile(r'^(\w{3}) (\d+):(\d+)(?:-\d+)? (.*)$')

zip_path, lang = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(zip_path) as z:
    name = next(n for n in z.namelist() if n.endswith('_vpl.txt'))
    lines = z.read(name).decode('utf-8-sig').splitlines()

books = {}
for line in lines:
    match = LINE.match(line)
    if not match:
        continue
    code, chapter, verse, text = match.groups()
    text = re.sub(r'\s+', ' ', text.replace('¶', '')).strip()
    if text:
        books.setdefault(code, {}).setdefault(int(chapter), []).append([int(verse), text])

if len(books) != 66:
    sys.exit(f'expected 66 books, found {len(books)}: {list(books)}')

out = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'bible' / lang
out.mkdir(parents=True, exist_ok=True)
for index, chapters in enumerate(books.values()):
    if sorted(chapters) != list(range(1, len(chapters) + 1)):
        sys.exit(f'book {index} has a gap in its chapters')
    data = [chapters[c] for c in sorted(chapters)]
    (out / f'{index}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(lang, len(books), 'books,', sum(len(c) for c in books.values()), 'chapters')
