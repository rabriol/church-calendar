# Production deployment

Both domains share the existing `church-calendar` Docker service (port 80) and Cloudflare Tunnel network (`whatsapp-bots_whatsapp-net`). The app chooses the appropriate area by hostname; the tabs retain their shared design while navigating across domains.

| Hostname | Tunnel service | Default page |
| --- | --- | --- |
| calendar.sdarmorangevale.com | http://church-calendar:80 | Agenda |
| bible.sdarmorangevale.com | http://church-calendar:80 | Bible reading |

In the Cloudflare One dashboard, locate the existing tunnel that serves the calendar and add the second published application route (`bible.sdarmorangevale.com`, HTTP, `church-calendar:80`). Do not alter the existing calendar route. The route and its DNS record must be present before the new hostname works. For a locally managed tunnel use the equivalent ingress rule and DNS route, above the fallback rule.

The existing GitHub Actions workflows deploy on pushes to `main`: VPS Docker serves at the domain root and GitHub Pages serves at its repository subpath. Localhost/GitHub Pages retain hash-based navigation. No second container or repository is necessary.

Check the actual YouVersion configuration for the new origin; Vite reads `VITE_YOUVERSION_APP_KEY` at build time. Keep credentials out of source control, and configure the allowed site origins if applicable. Audio is offered only for matching recorded narrations; no device voice fallback.

Reading progress is stored only in each browser origin. New production progress will be stored on bible.sdarmorangevale.com; old data in localhost or another subdomain is not automatically transferred. No data is deleted by the domain change.

English is the default on both sites when there is no valid saved language or explicit `lang` query. Explicit language preferences are saved in `ncc.language` in each origin's localStorage; existing saved preferences are preserved. A cross-host tab link carries the selected language (including Portuguese), and the receiving site saves it. The reading plan choice remains in `leitura2027.plan`; visiting the bare reading URL restores the chosen plan without resetting progress. Clearing site data or switching browser profiles does not transfer these preferences.

Optional Cloudflare Web Analytics and self-hosted Umami setup is documented in [Analytics](analytics.md). Analytics remains disabled until configured.
