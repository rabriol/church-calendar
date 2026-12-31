#!/usr/bin/env python3
"""Import an authorized VPL or USX ZIP into public/bible/<version>/<book>.json.

Usage: python3 scripts/import-bible.py ARCHIVE VERSION
Only import sources with verified redistribution permission. Text is kept in
canonical order, without markup/notes; omitted verses stay omitted.
"""
import json
import pathlib
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
CODES = ('GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV').split()
COUNTS = [int(n) for n in re.findall(r'^(\d+)\|', (ROOT/'src/data/bibleBooks.js').read_text(), re.M)]
ALIASES = dict(zip('SOL EZE JOE NAH MAR JOH PHI JAM 1JO 2JO 3JO'.split(), 'SNG EZK JOL NAM MRK JHN PHP JAS 1JN 2JN 3JN'.split()))
LINE = re.compile(r'^(\w{3}) (\d+):(\d+) (.*)$')

def clean(text):
    return re.sub(r'\s+', ' ', text.replace('¶', '')).strip()

def append(books, code, chapter, verse, text):
    if code not in CODES:
        raise ValueError(f'Unexpected book {code}')
    rows = books.setdefault(code, {}).setdefault(chapter, [])
    if text:
        if rows and verse <= rows[-1][0]:
            raise ValueError(f'Non-increasing verse number: {code} {chapter}:{verse}')
        rows.append([verse, text])

def read_vpl(z, name):
    books = {}
    for line in z.read(name).decode('utf-8-sig').splitlines():
        match = LINE.fullmatch(line)
        if not match:
            raise ValueError(f'Unrecognized VPL line: {line[:40]}')
        code, chapter, verse, text = match.groups()
        append(books, ALIASES.get(code, code), int(chapter), int(verse), clean(text))
    return books

def read_usx(z):
    books = {}
    for name in z.namelist():
        if not name.lower().endswith('.usx'):
            continue
        root = ET.fromstring(z.read(name))
        code = root.find('book').get('code')
        if code in books:
            raise ValueError(f'Duplicate book {code}')
        chapter = verse = None
        chunks = []
        def add(text):
            if verse is not None and text:
                chunks.append(text)
        def walk(node):
            nonlocal chapter, verse, chunks
            if node.tag == 'chapter':
                if node.get('number'):
                    chapter = int(node.get('number'))
                return
            if node.tag == 'verse':
                if node.get('number'):
                    if verse is not None:
                        raise ValueError(f'Unclosed verse: {code} {chapter}:{verse}')
                    verse = int(node.get('number'))
                    chunks = []
                elif node.get('eid'):
                    if verse is None:
                        raise ValueError(f'Unmatched verse in {code} {chapter}')
                    append(books, code, chapter, verse, clean(''.join(chunks)))
                    verse = None
                return
            if node.tag == 'note':
                return
            add(node.text)
            for child in node:
                walk(child)
                add(child.tail)
            if node.tag == 'para':
                add(' ')
        walk(root)
        if verse is not None:
            raise ValueError(f'Unclosed final verse in {code}')
    return books

def import_archive(zip_path, version):
    if not re.fullmatch(r'[a-z0-9-]+', version):
        raise ValueError('Invalid version directory')
    with zipfile.ZipFile(zip_path) as z:
        vpl = next((n for n in z.namelist() if n.endswith('_vpl.txt')), None)
        books = read_vpl(z, vpl) if vpl else read_usx(z)
    if set(books) != set(CODES):
        raise ValueError(f'Expected all 66 canonical books; missing {set(CODES)-set(books)}')
    for code, count in zip(CODES, COUNTS):
        chapters = books[code]
        if sorted(chapters) != list(range(1, count+1)) or any(not rows for rows in chapters.values()):
            raise ValueError(f'Unexpected or empty chapters in {code}')
    out = ROOT/'public/bible'/version
    out.mkdir(parents=True, exist_ok=True)
    for index, code in enumerate(CODES):
        chapters = books[code]
        (out/f'{index}.json').write_text(json.dumps([chapters[c] for c in sorted(chapters)], ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(version, len(books), 'books,', sum(len(c) for c in books.values()), 'chapters,', sum(len(v) for b in books.values() for v in b.values()), 'verses')

if __name__ == '__main__':
    import_archive(*sys.argv[1:])
