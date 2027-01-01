# UI acceptance checklist

- [ ] Agenda and Leitura remain separate tabs and old hashes work.
- [ ] Shared header shows the existing NCC logo and “NCC” in all languages; language controls share the month/reading-heading row without horizontal overflow.
- [ ] Compare Agenda before/after on desktop and 390px mobile; no unintended changes.
- [ ] Compare Reading with canonical Agenda: colors, font, radii, spacing and panels. Reading must keep its approved personal dashboard, not the Agenda list format.
- [ ] Public release: confirm permission to distribute the 2009 Thematic and Chronological schedules before enabling it in a public deployment.
- [ ] Switching annual plans changes the dashboard, calendar, reader and audio passages consistently; each plan has independent saved progress and position; existing Traditional progress and deep links are preserved.
- [ ] Current-reading title: full passage reference, Bricolage Grotesque weight 700, 28px mobile/32px desktop inside the inset light-blue `accent-tint` header (date, reference and duration only). The outer card, progress section and action area stay white with the outer line border. Read/Continue and Listen must be inside the same card below the progress meter.
- [ ] The desktop calendar and chapter cards have aligned top/bottom edges and titles; mobile cards stack at natural height.
- [ ] Reader preserves the large blue chapter drop cap, theme-aware single paper surface, immersive scrolling on phones, editorial reading on portrait tablets, stacked spreads on landscape tablets and original paginated desktop; pagination and resume still work.
- [ ] Reader opens the selected day’s chapters and resumes the correct chapter; previous/next day navigation stays within the plan, preserves progress and does not mark chapters read. Chapter picker jumps within that day.
- [ ] Player retains square blue chapter cover, oversized translucent numeral, central round play/pause, ±10s, speed, timeline and synchronized verse; no automatic playback. The day-completion action sits immediately below the current reference, before the timeline.
- [ ] Narration credit is in a separate bottom-of-page footer, readable and complete, separated from player controls and transcript, with no fixed overlay.
- [ ] Audio transcript shows adjacent verses above/below the current verse when space allows, scrolls continuously on changes, follows long verses, respects reduced motion and does not mix translations.
- [ ] Text settings and verse actions use NCC styling, preserve all actions and settings, and close with their explicit controls; Escape closes settings without turning the page.
- [ ] All four languages work, text wraps, narrow mobile has no horizontal page overflow.
- [ ] Pending days section remains visible when empty or before the plan begins; the count and queue include only past incomplete days, and selecting the count scrolls to the queue.
- [ ] Test before plan start, current day, overdue, partially read, completed, future, all complete.
- [ ] Check resume across months, chapter and day toggles, persisted progress, direct reader and audio links, back navigation and date selection.
- [ ] Check keyboard navigation, focus, 44px controls, status text and progress accessibility.
- [ ] Run `npm test` and `npm run build`.
- [ ] Record approved screenshots under `references/` and compare on later UI changes (visual regression baseline; browser-preview CI artifacts are available after a successful workflow run).
- [ ] Annual PDF: download the selected plan in each language, verify all dates and references, every page's NCC letterhead and source credit, no clipping, correct filename, and no personal progress. Unit tests and build pass; browser/download and visual checks remain unverified locally because the sandbox disallows listening on localhost.
- [ ] Verify split chapter boundaries in reader, recorded player and PDF; ensure date-specific progress and rest day state. Automated unit coverage available; browser/live recorded audio validation pending.
- [ ] Production: confirm both HTTPS hostnames and Cloudflare Tunnel routes; direct root loads correct section, cross-host links and legacy hashes work, and reading progress stays in the Bible origin.
- [ ] Preferences: select each language and a plan, refresh and reopen the bare Reading URL, check cross-domain navigation (including Portuguese after another language), old progress and storage-blocked fallback. Unit coverage exists; live browser check required on deployment.
- [ ] Shared blue institutional footer: verify footer sits below content, never overlays, and remains at the bottom on short pages; test logo, four localized link sets, active tab, official church website destination, 390px reflow, and plan/narration attribution separately above it. Desktop/mobile browser comparison pending until deployed.
- [ ] Agenda location chips: select two and then all three locations, verify each selected and only their events shown; copy/open and refresh the URL, verify Back/Forward and clearing all; retain event share links and language query. UI regression check pending until deployment.
- [ ] Wider reader: confirm at 390px phone, 768px tablet, 1440px desktop the paper uses more horizontal space, respects 1/2 columns, no horizontal page overflow, and reflows the saved chapter/verse and page count when resized; retain the original listener and dashboard widths. Automated browser coverage added.
- [ ] Taller reader: on phone/tablet the paper reaches the bottom of the stable large viewport, pagination buttons remain at least 44px high and text occupies more vertical space; verify actual viewport resize, saved chapter, and reachable controls. Browser viewport test added; physical-device validation pending.
- [ ] Reader scroll stability: emulate browser chrome height changes and vertical touch scrolling on phone/tablet; assert unchanged paper/flow dimensions, text size, page count, page transform and saved position. Check intentional horizontal swipes, canceled and multi-touch gestures, rotation/width reflow, and text settings. Physical browser toolbar behavior remains to be checked on devices.
- [ ] Reader/footer separation: verify 24px on phone/tablet and 32px on desktop between the paper and institutional footer, without changing paper height or pagination; responsive browser assertion added.

- [ ] Automatic/explicit reader modes: check phone and tablet rotation, sticky compact controls, vertical scroll saving a real verse, no phantom page turns on toolbar changes, theme and font changes preserving anchor, local preference reload, no duplicate verse or overflow, and completion/day links. Automated coverage added; physical iOS/Android tablet/phone checks pending. Existing fixed-height and swipe checks explicitly select Pages mode.

- [ ] Continuous reader toolbar: verify Back, segmented Read/Listen, Aa, current date and previous/next day controls are immediately visible and remain reachable after scrolling on phones and both tablet orientations, without opening a disclosure. The date is not a selector; chapter and Bible-version selectors appear only in the reading paper header. Browser assertions cover these controls and the existing reading anchor.

- [ ] Agenda fundraising summary: verify current/goal USD amounts including cents, real zero, missing or incomplete months with no green summary (no borrowed totals), percent and remaining amount, event detail and donate link, all four languages and desktop/mobile bounds. Browser fixtures exercise the Google Sheets loading path; physical-device review and live months without source rows remain pending.
