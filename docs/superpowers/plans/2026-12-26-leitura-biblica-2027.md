# Leitura da Bíblia 2027 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.

**Goal:** A "Leitura" tab with the day's reading, a 2027 heatmap and late days.
**Architecture:** Pure logic in `src/utils/reading.js`, fake plan in `src/data/`, screens in `src/components/reading/`; progress in localStorage.
**Tech Stack:** React, Tailwind, `node --test`.
**Spec:** docs/superpowers/specs/2026-12-26-leitura-biblica-2027-design.md

## Global Constraints
- PT, EN, ES, RO. Same colors and fonts as the agenda. Today is never late. No Bible text, login or new dependencies. Not merged to main without a request.

## Review Focus
Damaged stored progress; blocked storage; invalid `?hoje=`; date before and after 2027; returning to Agenda from Leitura.

## Task 1: data and logic (test/reading.test.js first)
- `bibleBooks.js`: `bibleBooks: {chapters, names:{pt,en,es,ro}}[]` (66, 1189 chapters)
- `readingPlan2027.js`: `readingPlan: {date, passages:{book,from,to}[]}[]` (365)
- `reading.js`: `dayState(date,today,read)` -> read|late|today|future; `summarize(plan,today,read)` -> {read, late[], total, daysToStart}; `todayKey(search, now)`; `parseStored(raw)` -> Set; `toggleDate(set,date)` -> new Set; `formatPassages(passages, books, language)`
- [ ] failing tests - [ ] implement - [ ] pass - [ ] commit

## Task 2: screens
- `components/AppHeader.jsx` (title, tabs, languages; replaces AgendaHeader), `reading/ReadingPage.jsx`, `reading/DayCard.jsx`, `reading/Heatmap.jsx`, `i18n/readingStrings.js`, `App.jsx` picks by hash (`#leitura`), Agenda stays mounted
- [ ] implement - [ ] lint, test, build - [ ] browser at 320, 375 and 1280 - [ ] commit
