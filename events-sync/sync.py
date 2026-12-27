#!/usr/bin/env python3
from __future__ import annotations

import hashlib
import json
import os
import sys
import time
from dataclasses import dataclass
from datetime import datetime, date, time, timedelta, timezone
from zoneinfo import ZoneInfo
from typing import Any, Dict, List, Optional, Tuple

from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

from event_tabs import EVENTS_TABS_KEY, check_single_setting, parse_event_tab_gids, quote_sheet_name, titles_for_gids

# ----------------------------
# USER CONFIG
# ----------------------------
SPREADSHEET_ID = os.environ.get("SPREADSHEET_ID", "").strip()  # recommended to set env var
EVENTS_SHEET_NAME = "Events"
SETTINGS_SHEET_NAME = "Settings"

# If not set in Settings sheet, these are used:
DEFAULT_TIMEZONE = "America/Los_Angeles"
DEFAULT_CALENDAR_ID = "primary"

# OAuth scopes: full access to Sheets + Calendar
SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/calendar",
]

CREDENTIALS_FILE = "credentials.json"
TOKEN_FILE = "token.json"


# ----------------------------
# UTILITIES
# ----------------------------
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()

def sha256_text(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()

def normalize_bool(v: str) -> bool:
    return str(v).strip().lower() in ("true", "1", "yes", "y")

def tsv_join(values: List[str]) -> str:
    return "\t".join(values)

def backoff_sleep(attempt: int) -> None:
    # exponential backoff with cap
    delay = min(2 ** attempt, 32)
    time.sleep(delay)

def die(msg: str) -> None:
    print(f"ERROR: {msg}", file=sys.stderr)
    sys.exit(1)


# ----------------------------
# GOOGLE AUTH
# ----------------------------
def get_credentials() -> Credentials:
    creds: Optional[Credentials] = None
    if os.path.exists(TOKEN_FILE):
        creds = Credentials.from_authorized_user_file(TOKEN_FILE, SCOPES)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not os.path.exists(CREDENTIALS_FILE):
                die(f"Missing {CREDENTIALS_FILE}. Put your OAuth client json in this folder.")
            flow = InstalledAppFlow.from_client_secrets_file(CREDENTIALS_FILE, SCOPES)
            creds = flow.run_local_server(port=0)
        with open(TOKEN_FILE, "w", encoding="utf-8") as f:
            f.write(creds.to_json())
    return creds


# ----------------------------
# SHEETS I/O
# ----------------------------
def sheet_values_get(sheets_svc, spreadsheet_id: str, a1_range: str) -> List[List[str]]:
    for attempt in range(0, 6):
        try:
            resp = sheets_svc.spreadsheets().values().get(
                spreadsheetId=spreadsheet_id,
                range=a1_range,
                valueRenderOption="UNFORMATTED_VALUE",
            ).execute()
            return resp.get("values", [])
        except HttpError as e:
            if e.resp.status in (429, 500, 503):
                backoff_sleep(attempt)
                continue
            raise
    die("Sheets API request repeatedly failed (get).")

def sheet_values_batch_update(
    sheets_svc,
    spreadsheet_id: str,
    updates: List[Tuple[str, List[List[Any]]]],
) -> None:
    # updates: [(rangeA1, [[...]]), ...]
    if not updates:
        return

    data = [{"range": r, "values": v} for (r, v) in updates]
    body = {"valueInputOption": "RAW", "data": data}

    for attempt in range(0, 6):
        try:
            sheets_svc.spreadsheets().values().batchUpdate(
                spreadsheetId=spreadsheet_id,
                body=body
            ).execute()
            return
        except HttpError as e:
            if e.resp.status in (429, 500, 503):
                backoff_sleep(attempt)
                continue
            raise
    die("Sheets API request repeatedly failed (batchUpdate).")


def list_sheets(sheets_svc, spreadsheet_id: str) -> List[Tuple[int, str]]:
    resp = sheets_svc.spreadsheets().get(
        spreadsheetId=spreadsheet_id, fields="sheets.properties(sheetId,title)"
    ).execute()
    return [(s["properties"]["sheetId"], s["properties"]["title"]) for s in resp["sheets"]]


def parse_settings(values: List[List[str]]) -> Dict[str, str]:
    # Expect header: key | value
    settings: Dict[str, str] = {}
    if not values:
        return settings
    for row in values[1:]:
        if len(row) < 2:
            continue
        k = str(row[0]).strip()
        v = str(row[1]).strip()
        if k:
            settings[k] = v
    return settings


@dataclass
class EventRow:
    row_index_1based: int  # in sheet
    cells: Dict[str, str]  # header -> cell value

def parse_events_table(values: List[List[Any]]) -> Tuple[List[str], List[EventRow]]:
    if not values or not values[0]:
        die("Events sheet is empty or missing headers.")

    headers = [str(h).strip() for h in values[0]]
    rows: List[EventRow] = []

    for i, raw_row in enumerate(values[1:], start=2):  # sheet row number (1-based)
        row_cells: Dict[str, str] = {}
        for col_idx, header in enumerate(headers):
            val = raw_row[col_idx] if col_idx < len(raw_row) else ""
            row_cells[header] = "" if val is None else str(val)
        # skip completely empty lines
        if all((str(v).strip() == "" for v in row_cells.values())):
            continue
        rows.append(EventRow(row_index_1based=i, cells=row_cells))

    return headers, rows


# ----------------------------
# CALENDAR I/O
# ----------------------------
def calendar_upsert_event(cal_svc, event_id: Optional[str], payload: Dict[str, Any]) -> str:
    for attempt in range(0, 6):
        try:
            if event_id:
                updated = cal_svc.events().patch(calendarId=DEFAULT_CALENDAR_ID, eventId=event_id, body=payload).execute()
                return updated["id"]
            created = cal_svc.events().insert(calendarId=DEFAULT_CALENDAR_ID, body=payload).execute()
            return created["id"]
        except HttpError as e:
            if e.resp.status in (429, 500, 503):
                backoff_sleep(attempt)
                continue
            raise
    die("Calendar API repeatedly failed (upsert).")

def calendar_delete_event(cal_svc, event_id: str) -> None:
    for attempt in range(0, 6):
        try:
            cal_svc.events().delete(calendarId=DEFAULT_CALENDAR_ID, eventId=event_id).execute()
            return
        except HttpError as e:
            # Deleting something already gone shouldn't kill the sync
            if e.resp.status == 404:
                return
            if e.resp.status in (429, 500, 503):
                backoff_sleep(attempt)
                continue
            raise
    die("Calendar API repeatedly failed (delete).")


# ----------------------------
# MAPPING / CHECKSUM
# ----------------------------
CHECKSUM_FIELDS = [
    "title", "description", "location",
    "start_date", "start_time", "end_date", "end_time",
    "timezone", "all_day", "recurrence_rule",
    "attendees", "reminders", "visibility", "status",
    "sync_action",
]

def compute_checksum(cells: Dict[str, str], defaults: Dict[str, str]) -> str:
    merged = dict(cells)
    if not merged.get("timezone"):
        merged["timezone"] = defaults.get("default_timezone", DEFAULT_TIMEZONE)

    obj = {k: str(merged.get(k, "")).strip() for k in CHECKSUM_FIELDS}
    return sha256_text(json.dumps(obj, sort_keys=True, ensure_ascii=False))

def build_calendar_payload(cells: Dict[str, str], defaults: Dict[str, str]) -> Dict[str, Any]:
    title = cells.get("title", "").strip()
    if not title:
        raise ValueError("Missing title")

    tz_name = (cells.get("timezone") or defaults.get("default_timezone") or DEFAULT_TIMEZONE).strip()
    tz = ZoneInfo(tz_name)

    all_day = normalize_bool(cells.get("all_day", "FALSE"))

    start_date_s = cells.get("start_date", "").strip()
    end_date_s = (cells.get("end_date", "").strip() or start_date_s)

    start_time_s = cells.get("start_time", "").strip()
    end_time_s = cells.get("end_time", "").strip()

    if not start_date_s:
        raise ValueError("Missing start_date")

    payload: Dict[str, Any] = {
        "summary": title,
        "description": cells.get("description", "") or "",
        "location": cells.get("location", "") or "",
    }

    # Optional fields (keep simple while debugging)
    vis = (cells.get("visibility") or "").strip().lower()
    if vis:
        payload["visibility"] = vis

    status = (cells.get("status") or "").strip().lower()
    if status:
        payload["status"] = status  # "confirmed" / "cancelled"

    # ---- Start/End handling ----
    if all_day or (start_time_s == "" and end_time_s == ""):
        start_d = parse_sheet_date(start_date_s)
        end_d_inclusive = parse_sheet_date(end_date_s) if end_date_s else start_d

        # Calendar API uses exclusive end date for all-day events
        end_d_exclusive = end_d_inclusive + timedelta(days=1)

        payload["start"] = {"date": start_d.isoformat()}
        payload["end"] = {"date": end_d_exclusive.isoformat()}

    else:
        if not start_time_s or not end_time_s:
            raise ValueError("Timed events require start_time and end_time (or set all_day=TRUE).")

        start_d = parse_sheet_date(start_date_s)
        end_d = parse_sheet_date(end_date_s) if end_date_s else start_d

        h1, m1 = parse_sheet_time(start_time_s)
        h2, m2 = parse_sheet_time(end_time_s)

        start_dt = datetime.combine(start_d, time(h1, m1), tzinfo=tz)
        end_dt = datetime.combine(end_d, time(h2, m2), tzinfo=tz)

        if end_dt <= start_dt:
            raise ValueError(f"end must be after start (start={start_dt.isoformat()}, end={end_dt.isoformat()})")

        # RFC3339 with offset (e.g. 2026-01-17T18:30:00-08:00)
        payload["start"] = {"dateTime": start_dt.isoformat(), "timeZone": tz_name}
        payload["end"] = {"dateTime": end_dt.isoformat(), "timeZone": tz_name}

    # Recurrence
    rr = cells.get("recurrence_rule", "").strip()
    if rr:
        payload["recurrence"] = [rr]

    # Attendees: "a@x.com; b@y.com"
    attendees_raw = cells.get("attendees", "").strip()
    if attendees_raw:
        emails = [e.strip() for e in attendees_raw.split(";") if e.strip()]
        payload["attendees"] = [{"email": e} for e in emails]

    # Reminders: "popup:30,email:1440"
    rem_raw = cells.get("reminders", "").strip()
    if rem_raw:
        overrides = []
        parts = [p.strip() for p in rem_raw.split(",") if p.strip()]
        for p in parts:
            if ":" not in p:
                continue
            method, minutes = p.split(":", 1)
            overrides.append({"method": method.strip(), "minutes": int(minutes.strip())})
        if overrides:
            payload["reminders"] = {"useDefault": False, "overrides": overrides}

    return payload

SHEETS_EPOCH = date(1899, 12, 30)  # Google Sheets uses this base for serial dates

def parse_sheet_date(value: str) -> date:
    """
    Accepts:
      - 'YYYY-MM-DD'
      - numeric strings like '46039' (Google Sheets serial date)
    Returns a datetime.date
    """
    v = (value or "").strip()
    if not v:
        raise ValueError("Missing date")

    # Try ISO first
    if "-" in v:
        return date.fromisoformat(v)

    # Fallback: Sheets serial number
    try:
        serial = int(float(v))
        return SHEETS_EPOCH + timedelta(days=serial)
    except Exception:
        raise ValueError(f"Invalid date value: {value!r}")

def parse_sheet_time(value: str) -> tuple[int, int]:
    """
    Accepts:
      - 'HH:MM'
      - numeric strings like '0.7708333333' (Sheets time fraction of day)
    Returns (hour, minute)
    """
    v = (value or "").strip()
    if not v:
        raise ValueError("Missing time")

    if ":" in v:
        h, m = v.split(":", 1)
        return int(h), int(m)

    # Sheets time fraction (0..1)
    try:
        frac = float(v)
        total_minutes = int(round(frac * 24 * 60))
        h = (total_minutes // 60) % 24
        m = total_minutes % 60
        return h, m
    except Exception:
        raise ValueError(f"Invalid time value: {value!r}")


# ----------------------------
# MAIN SYNC
# ----------------------------
def sync_tab(title: str, sheets_svc, cal_svc, defaults: Dict[str, str], dry_run: bool,
             actions_summary: Dict[str, int]) -> None:
    """Syncs one events tab with Calendar and writes the results back to it."""
    tab = quote_sheet_name(title)
    default_calendar = defaults["default_calendar_id"]

    # Read events
    events_values = sheet_values_get(
        sheets_svc, SPREADSHEET_ID, f"{tab}!A1:Z2000"
    )
    headers, event_rows = parse_events_table(events_values)

    # Locate important columns for writing back
    def col_index(name: str) -> int:
        if name not in headers:
            die(f"Missing required column '{name}' in Events header row.")
        return headers.index(name)

    idx_event_id = col_index("event_id")
    idx_last_synced = col_index("last_synced_at")
    idx_last_error = col_index("last_error")
    idx_checksum = col_index("checksum")

    updates: List[Tuple[str, List[List[Any]]]] = []

    for r in event_rows:
        c = r.cells
        row_id = c.get("row_id", "").strip()
        sync_action = (c.get("sync_action") or "UPSERT").strip().upper()
        calendar_id = (c.get("calendar_id") or default_calendar).strip()
        existing_event_id = c.get("event_id", "").strip() or None

        # checksum
        new_checksum = compute_checksum(c, defaults)
        old_checksum = c.get("checksum", "").strip()

        # If UPSERT and nothing changed and we already have an event_id, skip
        if sync_action == "UPSERT" and existing_event_id and old_checksum == new_checksum:
            actions_summary["skipped"] += 1
            continue

        # Prepare write-back cells (we update 1 row across multiple columns)
        # We'll write: event_id, last_synced_at, last_error, checksum
        last_synced = ""
        last_error = ""
        event_id_to_write = existing_event_id or ""

        try:
            if sync_action == "SKIP":
                actions_summary["skipped"] += 1
                continue

            if sync_action == "DELETE":
                if existing_event_id:
                    if not dry_run:
                        calendar_delete_event(cal_svc, existing_event_id)
                    actions_summary["deleted"] += 1
                    event_id_to_write = ""  # clear it
                    last_synced = now_iso()
                else:
                    actions_summary["skipped"] += 1  # nothing to delete
                # still write checksum to reflect row state
            else:
                # UPSERT
                payload = build_calendar_payload(c, defaults)

                if dry_run:
                    # pretend we created/updated
                    if existing_event_id:
                        actions_summary["updated"] += 1
                        event_id_to_write = existing_event_id
                    else:
                        actions_summary["created"] += 1
                        event_id_to_write = ""  # don’t invent IDs in dry run
                    last_synced = now_iso()
                else:
                    print("\n--- Calendar payload ---")
                    print(json.dumps(payload, indent=2))
                    print("------------------------\n")
                    returned_id = calendar_upsert_event(cal_svc, existing_event_id, payload)
                    if existing_event_id:
                        actions_summary["updated"] += 1
                    else:
                        actions_summary["created"] += 1
                    event_id_to_write = returned_id
                    last_synced = now_iso()

        except HttpError as e:
            try:
                details = e.content.decode("utf-8", errors="ignore")
            except Exception:
                details = str(e)
            actions_summary["errors"] += 1
            last_error = f"HttpError {e.resp.status}: {details}"

        # Build a row write-back in A1 notation: we update cells in the same row, individual ranges
        # Row number r.row_index_1based, columns are 0-based indexes in headers.
        # Convert column index to letter:
        def col_letter(idx0: int) -> str:
            # 0->A, 25->Z, 26->AA ...
            s = ""
            n = idx0 + 1
            while n:
                n, rem = divmod(n - 1, 26)
                s = chr(65 + rem) + s
            return s

        row_num = r.row_index_1based
        updates.append((f"{tab}!{col_letter(idx_event_id)}{row_num}", [[event_id_to_write]]))
        updates.append((f"{tab}!{col_letter(idx_last_synced)}{row_num}", [[last_synced]]))
        updates.append((f"{tab}!{col_letter(idx_last_error)}{row_num}", [[last_error]]))
        updates.append((f"{tab}!{col_letter(idx_checksum)}{row_num}", [[new_checksum]]))

        # If too many tiny updates, flush periodically
        if len(updates) >= 200:
            if not dry_run:
                sheet_values_batch_update(sheets_svc, SPREADSHEET_ID, updates)
            updates.clear()

        if row_id:
            print(f"[{sync_action}] row_id={row_id} event_id={existing_event_id or '-'} "
                  f"changed={'yes' if old_checksum != new_checksum else 'no'} "
                  f"{'(dry-run)' if dry_run else ''} "
                  f"{'ERROR: ' + last_error if last_error else ''}")

    # Final flush
    if updates and not dry_run:
        sheet_values_batch_update(sheets_svc, SPREADSHEET_ID, updates)


def main() -> None:
    if not SPREADSHEET_ID:
        die("Set SPREADSHEET_ID env var, e.g. export SPREADSHEET_ID='...'\n"
            "Or edit SPREADSHEET_ID at top of sync.py.")

    creds = get_credentials()
    sheets_svc = build("sheets", "v4", credentials=creds)
    cal_svc = build("calendar", "v3", credentials=creds)

    # Read settings
    settings_values = sheet_values_get(
        sheets_svc, SPREADSHEET_ID, f"{SETTINGS_SHEET_NAME}!A1:B1000"
    )
    check_single_setting(settings_values)
    settings = parse_settings(settings_values)

    dry_run = normalize_bool(settings.get("dry_run", "FALSE"))
    default_calendar = (settings.get("default_calendar_id") or DEFAULT_CALENDAR_ID).strip()
    default_tz = (settings.get("default_timezone") or DEFAULT_TIMEZONE).strip()
    defaults = {"default_calendar_id": default_calendar, "default_timezone": default_tz}

    # One tab per year when Settings lists them, otherwise just "Events".
    gids = parse_event_tab_gids(settings.get(EVENTS_TABS_KEY, ""))
    titles = titles_for_gids(list_sheets(sheets_svc, SPREADSHEET_ID), gids) if gids else [EVENTS_SHEET_NAME]

    actions_summary = {"created": 0, "updated": 0, "deleted": 0, "skipped": 0, "errors": 0}
    for title in titles:
        print(f"\n=== {title} ===")
        sync_tab(title, sheets_svc, cal_svc, defaults, dry_run, actions_summary)

    print("\nDone.")
    print(json.dumps(actions_summary, indent=2))


if __name__ == "__main__":
    main()
