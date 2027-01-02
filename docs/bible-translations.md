# Local Bible editions

The reader serves JSON by book from `public/bible/`. Local text requires no YouVersion request; existing version IDs and stored preferences remain valid. The online catalog is discovered on interaction, or when no local edition exists. Recorded audio remains subject to the provider's availability and limits. The response cache is in memory, respects HTTP caching directives and pauses retries on rate limits.

## Imported editions

| Edition | Source archive / SHA-256 | Rights | Books / chapters / verse entries |
|---|---|---|---|
| [Biblica® Open Nova Bíblia Viva™](https://open.bible/bibles/biblica-open-nova-b%C3%ADblia-viva-2007) | Biblica® Open Nova Bíblia Viva 2007.zip / 4bf377f2a5a16b58dcd6db34a5b932dc8cc5b89ac98c106208deb790d1a324d6 | CC BY-SA 4.0, confirmed in archive metadata | 66 / 1189 / 31105 |
| [King James Version](https://ebible.org/details.php?id=eng-kjv2006) | eng-kjv2006_vpl.zip / 888b477b2945dacfd531d87a03bb32ece14b3992e133513e9033c47db904dcd3 | Public domain in USA; special UK rights may apply | 66 / 1189 / 31102 |
| [Berean Standard Bible](https://ebible.org/bible/details.php?id=engbsb) | engbsb_vpl.zip / 3ab993b947947d0c1c3d9b7a9ec97ae93745a4b9bc50461021c51d2ab4800de7 | [Public domain dedication](https://berean.bible/terms.htm) | 66 / 1189 / 31086 |
| [Versión Biblia Libre](https://ebible.org/bible/details.php?id=spavbl) | spavbl_vpl.zip / 8c020479d393c27d0162315c989e6552ccdc14c35accb721f03d836a13a17c8a | CC BY-SA 4.0 | 66 / 1189 / 31086 |

Run `python3 scripts/import-bible.py ARCHIVE VERSION_DIRECTORY` with an authorized source ZIP to reproduce the conversion. The importer removes notes and markup (USX), normalizes whitespace, and preserves verse numbering and absent verses. Attribution is included in each edition's directory and the reader. CC BY-SA applies to the converted Bible data; it does not relicense unrelated application code.

## Preferred contemporary versions

| Language | Preferred provider editions | Preferred local alternative |
|---|---|---|
| Portuguese | NVI (129), ARA (1608) | NBV |
| English | NIV (111), ESV (59) | KJV, BSB |
| Spanish | RVR1960 (149), NVI (128) | RVR1909, VBL |
| Romanian | VDC Cornilescu (191), NTR (126) | Cornilescu 1924 via HelloAO (on demand) |

These public Bible.com IDs prioritize only editions returned by the authorized YouVersion API catalog for the current language and passage. They do not grant permission to redistribute complete protected Bibles. Their text is fetched on demand using the existing provider, never bulk imported or persisted. Full local hosting requires the relevant publisher's authorization. See [Biblica](https://www.biblica.com/permissions/), [Crossway](https://www.crossway.org/permissions/), [American Bible Society](https://www.americanbible.org/rights-and-permissions/), [SBB](https://www.sbb.org.br/) and the Romanian Bible Society.

For new readers and online failures, prefer the listed local alternative (existing saved selections are retained). If an online version fails and a local edition exists, visibly identify the substitute without overwriting the saved online preference. Bible.com chapter links use the selected online edition or a preferred edition of the selected language. The existing local Bible Livre and WEB remain available.

Portuguese uses NBV, English uses KJV, and Spanish uses Reina-Valera 1909 as the default for new readers and the first selector option, even when online editions are available. Existing saved choices remain unchanged. The selector shows the abbreviation followed by the full version name, separated by a hyphen, including for the currently selected version.

## Romanian

- [Biblia Traducerea Fidela](https://ebible.org/details.php?id=ronbtf): copyright 2015 Brian James Nibbe; distributor permission is not automatically permission for NCC. Do not bundle without explicit redistribution rights.
- [Biblia Sinodală 1914](https://only.bible/ro/downloads/sinod1914/): historical Latin-script edition listed as public domain; JSON available. Before importing, verify rights of the transcription and map Orthodox Psalm numbering, book counts and verse references against the plan.
- [Cornilescu 1924](https://ebible.org/bible/details.php?id=ron1924): eBible.org lists this particular Cyrillic-script edition as public domain. Modern revised Latin-script editions have separate copyright notices.
- [Biblia Liberă](https://ebible.org/details.php?id=ronbl): public domain, but New Testament only.

Do not assume that a free-to-read or downloadable Bible is freely redistributable.

## Validation

Unit tests cover every newly imported book and expected chapter count, catalog prioritization without inventing access, legacy IDs and language-specific fallback links. A Playwright scenario covers local edition selection and preference persistence for PT/EN/ES. Live API entitlements, desktop/mobile screenshots and the browser test run remain unverified in the local sandbox; validate in CI and a deployment with an authorized key before claiming all online texts are available.

## No-cost recorded audio

For complete chapters, the player can stream selected published chapter recordings directly from their source hosts. It does not use R2 or make YouVersion calls for successful public audio playback. Source selection is explicit per version:

- BSB: [Barry Hays, Berean Bible CC0 dedication](https://bereanbible.com/audio/), [chapter M4A files at AudioTreasure](https://audiotreasure.com/content/BSB/index.htm).
- KJV: [Rev. Dan Wagner (1999), AudioTreasure](https://www.audiotreasure.com/AT_KJVA.htm), human voice, no music, used for noncommercial ministry under [the source terms](https://www.audiotreasure.com/faq.htm). Direct, on-demand chapter streaming only; no copied or rehosted files. This replaces the previous synthetic KJV recording. If unavailable, use the existing authorized exact-edition timed provider if available.
- Reina-Valera 1909: [Samuel Montoya, Audio Power](https://theaudiopower.org/translations/rv/), human voice, 1,189 published chapter links. Replaces the previous synthetic recording. Stream the original public download links on demand, do not copy/rehost or claim public-domain recording rights; the source does not state a redistribution license.
- Cornilescu 1924 / `ron_wp`: WordProject narration via the [AO Lab API](https://bible.helloao.org/docs/terms/), all 1,189 chapter links. Stream the AO CDN, not the original WordProject server (which requests that sites not bulk-link its audio).
- Chinese Union Version / `cmn_cu1`: Mandarin narration linked by the same chapter API, all 1,189 chapters. Use the `mandarin` track rather than Cantonese. The public audio CDN is a provider-supplied source; direct links only, no local mirror.

No complete audio collections are copied into Git or the Docker image. The browser requests metadata only for the selected day's chapters after entering listening mode. Chapter audio has no verse timing metadata, so the player shows a chapter reference and real elapsed seconds, saves chapter/time separately, and does not highlight a guessed verse. Partial chapters require exact-edition timed audio; verse jumps are offered only with timed audio. If the original host is unavailable, use only an authorized matching recording or display unavailable. Keep source credits and links. These free links depend on the publishers' continued availability and policies; do not assume permission for high-volume external streaming.

Optional: when a separate, directly reachable HTTPS static audio origin has been provisioned with sufficient existing storage/bandwidth and redistribution permission, set `VITE_PUBLIC_BIBLE_AUDIO_BASE` at build time. The layout is `<base>/bsb/<zero-based-book>-<chapter>.m4a`. Use verified chapter archives and keep each recording's license. Do not route bulk audio through the existing public Cloudflare Tunnel merely to avoid R2: [Cloudflare's Tunnel FAQ](https://developers.cloudflare.com/cloudflare-one/faq/cloudflare-tunnels-faq/) describes limitations on large-file streaming. A DNS-only hostname with direct HTTPS would need separate user approval and provisioning; it has not been configured.

Portuguese NBV uses the CC BY-SA 4.0 recording of IA Dora from only.bible for whole chapters. Portuguese Bíblia Livre, Spanish VBL and the non-Cornilescu Romanian versions are reading-only unless an authorized matching recording is available. Do not presume public redistribution permission based on availability in YouVersion.

Validation: original BSB and RVR Genesis 1 metadata observed in browser, KJV chapter URL patterns and RVR 66 book prefixes checked using source players. Unit tests validate URI construction for all 1,189 chapters per edition, correct chapter-only fallback rules and requested-track metadata loading. End-to-end player integration and device/browser playback in NCC remain to be validated after deployment.

## Original section headings

The reader now loads optional, per-edition `headings.json` files. Each record is
`[beforeVerse, title, USFM/USX style]`, indexed by zero-based book and one-based
chapter. These are display metadata only, never part of a verse, a share link,
reading position, or narration. They are shown only when the anchored verse is
in the scheduled range. A missing heading file must not prevent reading.
The on-demand YouVersion HTML parser also preserves actual section headings
in memory when the authorized response includes them; no additional API
requests or persistent copies are made.

The source inspection found the following (January 1, 2027):

| Edition | Imported headings | Source and source archive SHA-256 |
|---|---:|---|
| NBV | 23 (one section title, 22 acrostic labels in Psalm 119) | Exact original USX archive above, 4bf377f2a5a16b58dcd6db34a5b932dc8cc5b89ac98c106208deb790d1a324d6 |
| BSB | 3,123 | [USFM](https://ebible.org/details.php?id=engbsb), 8395a360cc148d4fb79ec5cb1dfa58d0b5972c0c848d8b443067ccac91baec1c; matching original VPL SHA above |
| KJV | 22 (Psalm 119 acrostic labels) | [USFM](https://ebible.org/details.php?id=eng-kjv2006), 66d1480f2ce891547d0006cde812eafca759876d74d928b161770475a1e2e56e; matching original VPL SHA above |
| WEB | 5 (the five books of Psalms) | [Updated 66-book USFM](https://ebible.org/details.php?id=engwebp), b9d3c346ca744451a0061599d800125107ac5ffbfda0a45cbb3a068e3c00c003; matching VPL anchor text verified (5f81ef341eb4e8306a33b4a56a56b6439000d7174aceedac5729a9f433ebb868) |
| Bíblia Livre, RVR1909, VBL | 0 verified editorial section titles | Inspected eBible.org USFM archives porbr2018, spaRV1909 and spavbl; their canonical texts contain no editorial section markers. No synthetic titles added. |

Use `python3 scripts/import-headings.py ARCHIVE VERSION [MATCHING_VPL_ZIP]`.
The script verifies the existing verse anchor text against the original USX or
corresponding VPL export. Notes, cross-references, Psalm superscriptions
(already part of verse text where applicable), speaker labels and book-end
postscripts are not converted into editorial headings. The original verse JSON
is byte-for-byte unchanged. The headings retain each edition's license and
credit; NBV heading JSON remains CC BY-SA 4.0, attributed to Biblica, Inc.
Romanian remains provider-only; no local headings are invented.

### Recorded audio selection on resume

The regular Listen action prefers the existing chapter recording when the
saved position comes only from reading. An old saved audio verse resumes its chapter when only chapter audio is available. Explicit Listen-from-this-verse requires a matching timed recording. Chapter recordings still do not
fabricate verse timestamps or read outside scheduled partial passages.

Before replacing the synthetic KJV recording on January 1, 2027, we compared all 1,189 former KJV chapter URLs against the publisher's
[chapter manifest](https://www.publicdomainaudiobibles.com/content/mp3/KJV/chapters.json):
66 books, zero URL mismatches. HTTP range responses for sampled chapters
(including Psalm 119) returned MP3 data; Psalm 119 recorded playback was
observed in production. External availability and media compatibility still
depend on the browser and network.


### Dan Wagner KJV source

The official AudioTreasure voice-only player identifies the 1999 narrator and
lists the OT and NT MP3 downloads. Its FAQ limits the copyrighted recordings
to personal and noncommercial ministry use. The original copyright notice,
transcribed at [Thru the Bible](https://www.mp3bible.ca/), stipulates complete
copies including the notice and limits charges. NCC streams chapters directly
from the original authorized source, with credit and a link to the terms; we
do not copy, edit, commercially distribute, or mirror the MP3s. Any future
self-hosted archive requires confirming those conditions and streaming rights.
The optional public-domain static origin never applies to Dan Wagner.

Compared the HTML player catalog to the application's 66 books and canonical
chapter counts (1,188 listed, all matching); the source's Zechariah 14 URL is
omitted from its selector but returned a valid MP3 HTTP range response.
Sampled Genesis 1–2, Psalm 119 and John 1 also returned MP3 data. Chapter-only
audio remains chapter-only; no timestamps are invented, and a partial
scheduled passage requires a matching timed recording. The previous synthetic
recording is removed from source selection at Rafael's request. Its saved
time offset is never applied to Dan Wagner. If a chapter fails, the existing
authorized matching provider recording may be used if available; otherwise audio is unavailable.


### Nova Bíblia Viva — IA Dora (Portuguese)

The [only.bible catalog](https://only.bible/pt/audio/ai-pf-dora-nbv-pt/)
identifies Dora as a synthetic female Portuguese voice, 66 books and
1,189 chapters, ©/℗ 2026 only.bible, with the audio and Biblica Open Nova
Bíblia Viva 2007/2010 text licensed CC BY-SA 4.0. Credit and link to the
license are displayed in the player. Stream the original unmodified MP3
per chapter from `mp3.only.bible/v3/pt/nbv-pt/ai-pf-dora/`; no bulk
download or mirror, no change to scripture, no extra paid services.

The source's downloadable text metadata identifies 2025-05-15 revision 1,
the same release as our original USX. Comparing all 31,105 numbered local
verse entries against the source export found none missing and 31,098
identical; the seven differences are punctuation spacing (one) or speaker
labels in Song of Solomon (six), and the source has 116 separately numbered
Psalm superscriptions (verse zero). These represent formatting/metadata,
not a different translation; the source may narrate headings. Our scripture
files remain unchanged. The chapter catalog's 66 books and 1,189 chapter
counts match exactly. Tested HTTP MP3 range responses for Genesis 1–3,
Psalm 119, John 1 and Revelation 22. The chapter audio provides actual
duration, but no verified verse timings; continue using timed
provider recordings matching the edition for scheduled partial chapters; exact verse jumps require timing. Do not use this recording for the older Bíblia Livre edition.

## HelloAO Free Use Bible API — five editions (2027-01-01 PT)

The Bible and Calendar interfaces retain Portuguese, English, Spanish and
Romanian. The Bible version selector is organized into six language groups:
Portuguese, English, Spanish, Romanian, Mandarin Chinese (Simplified) and
Punjabi (Gurmukhi). The current interface language appears first, and readers
can choose any installed or authorized edition in any group independently of
the interface language. Explicitly selecting an interface language restores
its default Bible (NBV, KJV, RVR1909 or Latin-script Cornilescu); the chosen
scripture edition persists across chapters/reloads until then. Local legacy
`local` IDs are disambiguated by scripture language; old saved preferences
remain compatible. Audio uses the selected scripture's
language, not the interface language. Online discovery stays limited to the
four previously authorized provider language ranges, with Mandarin and Punjabi
served from the verified HelloAO editions. Reading plans, positions and progress
are unchanged.

| Edition / API ID | Original source / terms | Books / chapters / verses / editorial headings observed |
|---|---|---:|
| Cornilescu 1924, Latin script / `ron_wp` | [WordProject edition](https://www.wordproject.org/bibles/ro/index.htm), [source terms](https://www.wordproject.org/contact/new/copyrights.htm); AO catalog marks public domain. Modern revised editions have separate rights; we do not assert blanket redistribution rights for Cornilescu. | 66 / 1189 / 31102 / 0 |
| Chinese Union Version, simplified / `cmn_cu1` | [eBible.org](https://ebible.org/details.php?id=cmn-cu89s), public domain | 66 / 1189 / 31021 / 7 |
| Biblica Open Chinese Contemporary Bible, simplified / `cmn_cbs` | [Biblica/eBible.org](https://ebible.org/details.php?id=cmncbs), CC BY-SA 4.0 | 66 / 1189 / 30961 / 2103 |
| Punjabi Indian Revised Version (2019) / `pan_irv` | [Bridge Connectivity Solutions](https://ebible.org/pan/copyright.htm), CC BY-SA 4.0 | 66 / 1189 / 31104 / 2657 |
| Open Punjabi Contemporary Version / `pan_bib` | [Biblica/Digital Bible Library](https://app.library.bible/content/38de522697cd8943), CC BY-SA 4.0 per AO catalog | 66 / 1189 / 31103 / 1910 |

Source: [AO Lab catalog](https://bible.helloao.org/api/available_translations.json)
and [documented chapter endpoints](https://bible.helloao.org/docs/reference/translations/). Verified all five book lists return 66 canonical books and each
chapter count matches the current plans. Parsed all 5,945 chapters from the
provider's complete simplified responses for internal validation; no full Bible
files were added to Git or the deployment. Checked CORS on an Origin request.

Only requested passages are fetched from `bible.helloao.org` using
`/api/{id}/{book}/{chapter}.simple.json`; no API key, cookies, referer or progress
records are sent. Normal HTTP caching is allowed; no manual persistent scripture
store or bulk rescanning in production. Credits and original license links are
shown in the reader. Heading/verse content is preserved as served; notes,
formatting and poetry are not rendered. No Unicode normalization of Punjabi.
Omitted verse numbers are not synthesized. OCCB Isaiah 38 prints 21–22 after 6;
we preserve this source order and the original IDs rather than renumbering.
The API must remain reachable for uncached chapters. On failure the selected
version is retained, with retry and a source link; no misleading silent language
substitution.

The Cornilescu and CUV editions now use recorded chapter audio from the AO
Lab CDN as described above, for their selected scripture edition, regardless of the interface language. Their 1,189
links each were compared against the API's complete chapter manifests. CUV
provides timing metadata for many chapters, but this integration does not use
it; no verse highlighting is implied for any of these chapter recordings.
Partial passages and verse-level playback require matching timed recordings. OCCB and Punjabi PCV remain reading-only until matching recordings are integrated. No HelloAO edition may fall back to an unrelated YouVersion recording. Audio Power's 1,189 RVR1909 links were checked against
its chapter index, including single-chapter books and accented filenames. No
permission to redistribute the recordings is assumed; they remain on the
original providers' hosts.

## Recorded-only playback (2027-01-01 PT)

The device speech engine is not used. The player is offered only for a curated recording or an authorized provider catalog match of the selected edition. If a recording fails, playback is disabled and the reader remains available. No automatic substitute translation, synthesized device voice, or invented verse synchronization is permitted.

## Punjabi IRV recorded narration (2027-01-01 PT)

The Punjabi Indian Revised Audio Version by Davar Partners International (2021) is licensed CC BY-SA 4.0 and corresponds to the existing Eastern Punjabi IRV (BCS 2019), not PCV. The [producer catalog](https://davaraudiobibles.org/youversion/) and [Talking Bibles](https://listen.talkingbibles.org/en/language/pan-0071-04-bb) identify the complete 66-book, 1,189-chapter recording (0071-04-BB). The source explicitly denies cross-origin requests (HTTP 403, Same-origin audio only). The official [Vachan API resource 6](https://vachanonline.com/api/audio-bible?resource_id=6) identifies the Punjabi IRV Bible audio, 66 books, no files missing, and publishes a media base on the BCS CDN. Use that exact edition's chapter URLs directly, without copying files or circumventing Talking Bibles restrictions. From the actual Bible site origin Chromium loaded media metadata for Genesis 1, Psalm 119, Hebrews 1 and Revelation 22, and Genesis 1 playback advanced. Direct streaming is on demand only. The Talking Bibles chapter page remains an external fallback for failure or passages without exact timings. Punjabi PCV remains reading-only.
