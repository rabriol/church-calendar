"""The "events_tabs" row of the Settings tab says which tab holds each year,
e.g. "2026:0,2027:123456" (year:gid). whatsapp-bots and the calendar site read
it too."""

import re
from typing import List, Tuple

EVENTS_TABS_KEY = "events_tabs"


def check_single_setting(values: List[List[str]]) -> None:
    """Raises if Settings has more than one events_tabs row: each reader could
    pick a different one."""
    count = sum(1 for row in values if row and str(row[0]).strip() == EVENTS_TABS_KEY)
    if count > 1:
        raise ValueError(f"{EVENTS_TABS_KEY}: {count} rows with this key in Settings")


def parse_event_tab_gids(value: str) -> List[int]:
    """Gids of the configured tabs; [] when not configured. Raises on a typo,
    so a whole year is never skipped silently."""
    text = str(value or "").strip()
    if not text:
        return []
    gids = []
    for item in text.split(","):
        match = re.fullmatch(r"\s*\d{4}:(\d+)\s*", item)
        if not match:
            raise ValueError(f'{EVENTS_TABS_KEY}: invalid item "{item.strip()}" (use year:gid)')
        gids.append(int(match.group(1)))
    if len(set(gids)) != len(gids):
        raise ValueError(f'{EVENTS_TABS_KEY}: repeated gid in "{text}"')
    return gids


def titles_for_gids(sheets: List[Tuple[int, str]], gids: List[int]) -> List[str]:
    """Current titles of the tabs with these gids (renaming a tab is harmless)."""
    by_gid = dict(sheets)
    missing = [gid for gid in gids if gid not in by_gid]
    if missing:
        raise ValueError(f"{EVENTS_TABS_KEY}: no tab with gid {missing[0]}")
    return [by_gid[gid] for gid in gids]


def quote_sheet_name(name: str) -> str:
    """A1 notation: a title with spaces must be quoted."""
    return "'" + name.replace("'", "''") + "'"
