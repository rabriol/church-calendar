# church-calendar — project instructions

Before changing any user interface, read `docs/design-system/DESIGN_SYSTEM.md`, `COMPONENTS.md`, `PATTERNS.md`, and `CHECKLIST.md` in that directory. The current Agenda is the canonical visual reference; historical design specs under `docs/superpowers/` are not authoritative. The approved Reading layout is an adaptation of that same visual language.

- Keep Agenda and Leitura separate tabs, with existing `#agenda` and `#leitura` navigation, shared `AppHeader`, PT/EN/ES/RO interface languages in both. Bible versions are grouped by scripture language (including Mandarin and Punjabi), independent of interface language; selecting an interface language restores its default Bible.
- Do not change Agenda's appearance or behavior without explicit approval. Refactoring shared primitives requires visual/behavioral parity, review and tests.
- Use semantic Tailwind tokens, existing typefaces, spacing, icon and card patterns. Do not introduce additional colors, typography or visual patterns without approval.
- Reuse components from `src/components/ui/`, the shared header, existing Agenda primitives and icon set where suitable. Keep domain logic separate.
- Bible playback must use a verified recording matching the selected edition. Never use device text-to-speech or substitute a different edition. Hide audio controls when no matching recording is available.
- Preserve reading text/audio, localStorage compatibility, URL deep links, progress and accessibility. Do not reset existing data.
- Run `npm test` and `npm run build`; follow the UI validation checklist. Record any unverified checks and update the design system only for approved decisions.

- Whenever adding or updating events in the Events spreadsheet, provide fixed translations for changed titles and any new descriptions/location labels in all four Calendar languages (PT/EN/ES/RO) in `src/i18n/titleTranslations.js`. Preserve original wording and proper names; verify translations without relying on the online translation service.
- Display an event's church only in the dedicated church metadata/badge and location filter, never as an automatically appended title suffix. Preserve official event names and non-redundant qualifiers.
