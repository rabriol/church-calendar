# church-calendar

Public calendar site for the church, plus the script that keeps its data source in sync with Google Calendar. Both parts read/write the same Google Sheet.

## Structure

- **`/`** — React + Vite frontend. Reads events directly from a public Google Sheet CSV export (`src/services/googleSheetsService.js`) and renders the calendar, event timeline, and fundraiser progress. Deployed to GitHub Pages on every push to `main` (`.github/workflows/deploy.yml`).
- **`events-sync/`** — Python script that two-way syncs the "Events" tab of that same Sheet with Google Calendar. See [`events-sync/README.md`](events-sync/README.md) for setup.

## Frontend — development

```bash
npm install
npm run dev
```

## Frontend — build

```bash
npm run build
```

## Guides

- [Auto translation](AUTO_TRANSLATION_GUIDE.md)
- [Fundraiser setup](FUNDRAISER_SETUP_GUIDE.md)
- [Registration events](REGISTRATION_EVENTS_GUIDE.md)

## Production domains

- Agenda: https://calendar.sdarmorangevale.com/
- Bible reading: https://bible.sdarmorangevale.com/

Both domains use the same VPS Docker service. See [deployment configuration](docs/deployment.md) for the required Cloudflare Tunnel route.

For optional privacy-conscious analytics on both domains, see [Analytics setup](docs/analytics.md).
