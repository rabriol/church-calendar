# events-sync

Python script that keeps the "Events" Google Sheet and Google Calendar in sync (two-way). The frontend at the repo root reads events from the same Sheet.

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Copy `credentials.example.json` to `credentials.json` and fill it in with your Google OAuth client (Google Cloud Console → APIs & Services → Credentials → OAuth client ID → Desktop app). Both `credentials.json` and `token.json` are gitignored — never commit them.

## Run

```bash
export SPREADSHEET_ID=your_sheet_id
python sync.py
```

On first run it opens a browser to complete the OAuth flow and writes `token.json` for subsequent runs.

## One tab per year

The `events_tabs` row of the `Settings` tab (for example `2026:0,2027:123456789`, as `year:gid`) lists the tabs to sync. Without it, only `Events` is synced. A mistyped value stops the sync before anything is changed.
