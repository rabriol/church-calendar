# NCC Design System

Status: authoritative visual baseline for Agenda and Leitura. Extracted from the current implementation, not the older unmerged March 2026 design proposal. The existing Agenda appearance is protected; Reading follows its approved adaptation.

## Tokens

Source of truth: `tailwind.config.js` and font loading in `index.html`. Use semantic classes rather than hardcoding colors.

| Token | Value | Use |
|---|---|---|
| `ground` | #F7F6F3 | Page background |
| `ink` | #1A1A1A | Main text, selected filters |
| `muted` | #5F5E5A | Secondary text |
| `line` | #E6E3DD | Card/control borders |
| `soft` | #EFEDE8 | Neutral status/counts |
| `accent` | #2B4C7E | Primary actions, tabs, highlight |
| `accent-dark` | #1B3357 | Button hover |
| `accent-tint` | #E4E9F2 | Selected row, detail header |
| `give` | #1E7A4C | Completed/progress |
| `give-tint` | #E3F1E8 | Progress track |
| Warning | #FDF1CC / #6B5310 | Attention/overdue (existing pair) |

**Typography:** Bricolage Grotesque (`font-display`) for headings and headline numbers; Figtree (`font-sans`) for everything else. Normal body 15px, leading 1.45; metadata 12–13px. Page heading 26px bold. Detail title 28px mobile / 32px desktop. Highlight title 20px bold. Reading current-reading title uses the same full biblical reference as Agenda detail: Bricolage Grotesque, 700, 28px mobile / 32px desktop, ink on the light-blue `accent-tint` header, inside a white card with a line border.

**Geometry:** 1280px max page width; 16px mobile/28px desktop horizontal margin; 16px top gap; 24px desktop column gap. Cards 16–20px radii, no decorative shadows; buttons 12px radius, 44px minimum height; filters pill shaped. Use 16px card padding, 20px detail panel padding. Use existing line icons (`agenda/Icons.jsx`).

**Responsive:** 1024px desktop breakpoint. Agenda retains the two-column list and details up to 560px; Reading is a centered personal dashboard (1000px max), with calendar and chapters in two columns on desktop and a single column on mobile. Keep main tab navigation and languages in the shared header. Status must have text, not just color.

**Immersive reading and listening:** the open-book reader uses up to 1280px of total width, with compact outer gutters (8px phone, 12px tablet, 28px desktop) and inner paper padding (12px, 20px, 32px respectively) to maximize visible text. The reader also uses a stable large viewport height (independent of mobile browser toolbar changes), a 4px viewport-bottom gutter and compact vertical spacing around the paper heading and pagination, especially on phones and tablets; retain 44px controls. Leave 24px (phone/tablet) or 32px (desktop) of space between the reader paper and institutional footer, independently of the paper height. The dashboard remains 1000px. The reader uses the theme palettes from `src/utils/textSettings.js` for paper, text, chapter numbers and verse highlights; the surrounding chrome uses NCC tokens. Its header uses Bricolage Grotesque bold (24px mobile / 28px desktop) and the large chapter number stays at 3.4em relative to reading text. Reading and listening share the same paper. The dashboard offers only one full-width Read/Continue reading action; listening starts in the reader. A discreet 44px headphones icon aligned to the right of its passage title opens a bottom audio dock only on request. The dock has no cover, retains the round blue play/pause control, timeline, speed and ±10s, spans the available mobile width and becomes horizontal up to 840px on larger screens. Its measured height reserves space for text, pagination and the footer; closing pauses playback and restores the reading area. See the approved patterns.

**Responsive reader navigation:** Automatic selects immersive continuous scrolling on phones, a centered editorial column (740px maximum) on portrait tablets, vertically stacked two-column book spreads on landscape tablets, and existing paginated pages on desktop. Explicit scrolling or pages can be saved in Aa. Sticky continuous toolbar reuses the NCC back, Reading title and Aa row, always-visible previous/next day controls, and date only, with a blue position meter. Chapter and Bible-version selection belong exclusively in the same row as the passage title and headphones in the reading paper header; the institutional header scrolls naturally out of view. Existing fixed-height rules apply to pages only.

## Visual references

Canonical live source: `src/components/agenda/AgendaPage.jsx`, `NextEventCard.jsx`, `DayGroup.jsx`, `EventRow.jsx`, `EventDetail.jsx`, `DonationCard.jsx`, `LocationFilter.jsx`, `MonthPicker.jsx`, `src/components/AppHeader.jsx`. See `PATTERNS.md` for the approved Reading adaptation. Capture approved desktop/mobile screenshots during browser visual review; do not treat a random screenshot or old spec as a newer design decision.
