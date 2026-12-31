# Component catalogue

Prefer the existing component where its contract fits. The components below follow the protected Agenda appearance.

| Component | Source | Use |
|---|---|---|
| AppHeader | `src/components/AppHeader.jsx` | NCC logo and brand; languages aligned with contextual heading; separate tab row |
| AppFooter | `src/components/AppFooter.jsx` | Shared blue institutional footer, official NCC logo, localized navigation and church website link |
| MonthPicker | `src/components/agenda/MonthPicker.jsx` | Agenda month control; Reading uses its expandable weekly calendar |
| Icons | `src/components/agenda/Icons.jsx` | Existing stroke icons |
| LocationFilter | `src/components/agenda/LocationFilter.jsx` | Multi-select Agenda location chips with shareable URL filters |
| FilterChips | `src/components/ui/FilterChips.jsx` | Single-selection counts, based on LocationFilter |
| HighlightCard | `src/components/ui/HighlightCard.jsx` | Next/resume action, based on NextEventCard |
| ProgressBar | `src/components/ui/ProgressBar.jsx` | Accessible green meter with contextual neutral/tinted track |
| ProgressCard | `src/components/ui/ProgressCard.jsx` | Label, count, percentage and bar, based on DonationCard |
| DayGroup / EventRow | `src/components/agenda/` | Date headings and event rows; reference for ReadingRow |
| EventDetail | `src/components/agenda/EventDetail.jsx` | Tinted detail heading, actions, bordered information |
| Calendar | `src/components/reading/Calendar.jsx` | Week-first reading calendar with expandable month view |
| ReadingDashboard | `src/components/reading/ReadingDashboard.jsx` | Personal reading dashboard, white current-reading card with light-blue passage header, annual stats, calendar, chapters and overdue queue |

| ReadingDayNavigation | `src/components/reading/ReadingDayNavigation.jsx` | Date and previous/next day links, separate from page navigation |
| Reader / BiblePages | `src/components/reading/Reader.jsx`, `BiblePages.jsx` | Open-Bible page, large chapter drop cap, responsive paginated columns |
| BibleScroll | `src/components/reading/BibleScroll.jsx` | Continuous single-column or vertically stacked two-column spreads, saved verse anchor |
| ListenView / VerseFollow | `src/components/reading/Player.jsx`, `VerseFollow.jsx` | Original chapter cover, playback controls and synchronized verse |
| ModeSwitch / VersionSelect | `src/components/reading/ModeSwitch.jsx`, `VersionSelect.jsx` | Blue segmented mode switch and theme-aware native selector; version names use acronym - full name when available, including the selected version |
| TextSettings | `src/components/reading/TextSettings.jsx` | Native modal bottom sheet; size, spacing, theme and reading-navigation controls |

The new domain-neutral primitives are available to both tabs. Existing Agenda-specific cards/filters are not migrated in this change, to protect the user's approved Agenda. A later parity-tested migration may consolidate them; do not couple reading logic into Agenda or modify Agenda during a reading task.
