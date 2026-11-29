# Test plan and requirements traceability (Week 13)

**Source of requirements:** `docs/requirements/Lunar_New_Year_Website_Requirements.docx`, Draft 5.
**How the cases were made:** the agent was given the requirements document and asked to write, for every Must and Should requirement, at least one test that would fail if the requirement were not met, split into unit, integration and performance cases, each naming its requirement and expected result. We then checked every drafted case against the running site and the code (Section 4 lists the six we had to correct) before implementing them.

Week 7 cases (UT-1 to UT-8, IT-1 to IT-3, PT-1, PT-2) are kept and widened; everything numbered higher is new this week.

## 1. Unit tests (Vitest, jsdom, `npm run test:unit`)

| ID | Requirement | What it checks | Expected |
|---|---|---|---|
| UT-1 | FR-3 | `getEventState` at the exact opening and closing boundaries | before / open / between / after at the right second |
| UT-2 | FR-3, HO-10 | Local festival times resolve through `event.timezone`, across DST | Feb = UTC-6, July = UTC-5 |
| UT-3 | FR-4 | `filterSchedule` with no, combined and impossible filters; input not mutated | AND logic, `[]` for no match |
| UT-4 | FR-5 | `filterVendors` ignores case and spacing, matches any language, booth numbers | correct ids |
| UT-5 | FR-9 | `.ics` text (CRLF, UTC stamps, escaping, folding) and Google Calendar links | exact strings |
| UT-6 | FR-2 | Switcher loads, persists, sets `<html lang>`; every key and data label exists in all nine languages | no missing keys |
| UT-7, UT-8 | FR-13 | Chat language detection and intent routing in nine languages | right language, right source |
| UT-9 | FR-4, FR-5, HO-10 | Data integrity: unique ids and booths, real day/stage/type, times inside opening hours, **every stage has at least one item** | all pass |
| UT-10 | FR-11 | FAQ asks about hours, pricing, parking, food, accessibility, weather; same count in every language | all six topics present |
| UT-11 | FR-12, HO-10 | Zone map data: each stage once, zones inside the drawing and not overlapping, landmarks in nine languages | valid layout |
| UT-12 | FR-6, FR-7, HO-1, HO-5 | Ticket and form links are blank or a specific Eventbrite / Google Form; contact mailboxes are festival addresses | no personal or generic links |
| UT-13 | NFR-6, HO-7 | No key, token or private-key pattern in any shipped file or the built bundle; no `VITE_*KEY`; `.env` never tracked | none found |
| UT-14 | HO-8, NFR-6 | No image, font, stylesheet or script hot-linked from another site; the only iframe is the keyless map embed | none found |
| UT-15 | FR-1, decision 10.3 | `404.html` + `index.html` round trip keeps path, query and hash on github.io and on the custom domain | exact URLs |
| UT-16 | HO-9, FR-3 | Thank-you state holds for years after the festival, in every language | `after` |
| UT-17 | FR-12, NFR-3 | Zone map component: labelled drawing, one schedule link per zone, follows the language | renders and links |
| UT-18 | FR-2, FR-13 | Yang Yang greeting and four starter questions exist in every language and name all nine languages | all present |
| Chat server/worker | HO-13, NFR-6 | Origin allow-list, **refused origins are not echoed in CORS**, size and rate limits, key never leaves the server, model fallback | contract holds |

## 2. Integration tests (Playwright against the production build, `npm run test:e2e`)

Each case runs on an iPhone 13 profile and a desktop Chrome profile unless noted.

| ID | Requirement | What a visitor does | Expected |
|---|---|---|---|
| IT-1 | FR-1, FR-3, FR-6 | Lands on Home, opens every page from the menu, previews "happening now" | facts visible, all pages reachable |
| IT-2 | FR-2, FR-4, FR-5, FR-7 | Filters the schedule, searches vendors, switches language, opens Get Involved | lists, URL, count and empty state update |
| IT-3 | FR-13 | Asks Yang Yang questions in several languages, follows its links | answers from site data in the question's language |
| IT-4 | FR-8, FR-11, FR-12 | Tickets & Visit: keyless map, directions, parking and access lists, nine-question FAQ by keyboard, zone map links to that zone's schedule | all present, links filter correctly |
| IT-5 | FR-9 | Adds the festival (two days) and one schedule item to Google Calendar and as `.ics`; Escape closes the menu | valid files with the right times |
| IT-6 | FR-10 | Follows the Home culture teaser to the six tradition cards | lands on `#traditions` |
| IT-7 | NFR-3 | axe-core WCAG 2.1 A/AA scan of all six pages in English and Chinese (24 scans); skip link and chat by keyboard | zero violations |
| IT-8 | NFR-2, NFR-4 | All six pages in all nine languages at 320 px (54 page loads) | no sideways scroll, translated headings, right `lang` |
| IT-9 | NFR-5 | Browses everything and switches language | no cookies, only `msl-lang` stored, no off-site requests from the page, no forms |
| IT-10 | FR-3, HO-9 | Countdown at 4 moments: before, open, overnight, a year later | right state and message |
| IT-11 | FR-1 | Opens a filtered link directly; types a page that does not exist | filters applied; friendly 404 with a way home |

## 3. Performance tests (`npm run test:perf`, plus PT-5 inside the Playwright run)

| ID | Requirement | Measure | Threshold |
|---|---|---|---|
| PT-1 | NFR-2, NFR-3 | Lighthouse mobile, throttled 4G, all six pages: performance, accessibility, best practices, SEO, LCP, CLS, TBT (42 checks) | scores ≥ 90, LCP < 3 s, CLS < 0.1, TBT < 200 ms |
| PT-2 | NFR-2 | Main bundle raw and gzip, largest lazy chunk, largest language file, Home first-load weight | < 350 kB / 110 kB / 70 kB / 25 kB / 150 kB |
| PT-3 | FR-4, FR-5 | Vendor search over 600 rows and schedule filter over 520 items, worst case | < 100 ms |
| PT-4 | FR-13 | Yang Yang built-in engine: **first answer of a visit (cold)**, and p95 over 210 questions in nine languages | < 200 ms cold, < 50 ms p95 |
| PT-5 | NFR-2 | In the browser with 4x CPU slowdown: language switch, schedule filter, first chat answer | < 1.5 s, < 0.5 s, < 1.5 s |

## 4. Test cases we corrected during validation

| Case | What the draft said | Why it was wrong | Corrected to |
|---|---|---|---|
| IT-6 | Click "Learn the traditions" | The real button reads "Learn more about the traditions" | Real label |
| IT-7 | Skip link named "Skip to main content" | The site's text is "Skip to content" | Real label |
| IT-5 | Read the Google Calendar link with `decodeURIComponent` | Spaces are encoded as `+`, which that does not decode, so a correct link failed | Parse with `URL.searchParams` |
| UT-14 | Flag any `key=` in Visit.jsx as a Maps API key | It matched React's `key={...}` prop | Only `?key=` or `&key=` |
| UT-3 / IT-2 (Week 7) | "Day 1 at the market is empty" used as the empty-state example | That expectation encoded a real content gap (D-13): the market stage had no events at all | Use an impossible combination (market + performance) |
| UT-18 | Greeting must contain "Español" | Spanish writes its own language name in lower case, "español" | Case-insensitive match |

## 5. Production smoke tests (`npm run test:prod`, GitHub Actions `production-smoke.yml`)

Read-only checks against the live site, on phone and desktop. They run after every deploy, every morning at 7:17 AM Central, and on demand.

| ID | Check |
|---|---|
| PS-1 | Home loads over HTTPS with dates, venue, countdown, and no console errors |
| PS-2 | Every page opens from a direct link (exercises the GitHub Pages 404 redirect) |
| PS-3 | A shared filtered schedule link keeps its filters (regression for D-6) |
| PS-4 | Language switch works and survives a reload |
| PS-5 | Yang Yang answers the address question on the live site |
| PS-6 | Chat service is up and only grants CORS to the festival's own origin (regression for D-20) |
| PS-7 | This release is live: venue map and the nine-question FAQ are on the Visit page |

## 6. Requirements traceability

| Req | Priority | Status | Verified by |
|---|---|---|---|
| FR-1 Six pages, persistent nav, all devices | Must | Met | IT-1, IT-8, IT-11, UT-15, PS-2 |
| FR-2 Language switcher (nine languages) | Must | Met | UT-6, UT-18, IT-2, IT-8, PS-4 |
| FR-3 Countdown and live states | Must | Met | UT-1, UT-2, UT-16, IT-1, IT-10 |
| FR-4 Filterable schedule | Must | Met | UT-3, UT-9, IT-2, PT-3, PS-3 |
| FR-5 Vendor search | Must | Met | UT-4, UT-9, IT-2, PT-3 |
| FR-6 Tickets link out, no payments | Must | Met, link pending from MCCC | UT-12, IT-1 |
| FR-7 Forms link out | Must | Met, links pending from MCCC | UT-12, IT-2 |
| FR-8 Map, parking, entrances, accessibility | Must | Met | IT-4, UT-14 |
| FR-9 Add to calendar | Must | Met | UT-5, IT-5 |
| FR-10 Cultural education | Should | Met | IT-6 |
| FR-11 FAQ topics | Must | Met (fixed this week, D-15) | UT-10, IT-4 |
| FR-12 Zone map | Should / Stretch | Zone map met (new); booth map still stretch | UT-11, UT-17, IT-4, PS-7 |
| FR-13 Yang Yang | Should (built-in Must) | Met | UT-7, UT-8, UT-18, IT-3, PT-4, PS-5 |
| NFR-1 Festive visual direction | Must | Met (design review, not automated) | screenshots, peer review |
| NFR-2 Mobile-first | Must | Met | IT-8, PT-1, PT-5 |
| NFR-3 WCAG 2.1 AA | Must | Met (fixed this week, D-14) | IT-7, PT-1 |
| NFR-4 Scripts render, no layout breaks | Must | Met | IT-8 |
| NFR-5 Static, no cookies or personal data | Must | Met | IT-9 |
| NFR-6 No secrets, no paid services | Must | Met | UT-13, UT-14 |
| HO-1 to HO-6 Accounts and recovery | Must | Process items for the team, not testable in code | owner's guide Section 1 |
| HO-7 No dependency on AI tool accounts | Must | Met | UT-13 |
| HO-8 Assets stored in repo | Must | Met | UT-14 |
| HO-9 No upkeep after festival | Must | Met | UT-16, IT-10 |
| HO-10 Year data in data files | Should | Met | UT-9, UT-11 |
| HO-11 Owner's guide, English and Chinese | Must | Written this week (D-16); Chinese pending teammate review | `docs/OWNERS_GUIDE.md`, `OWNERS_GUIDE.zh.md` |
| HO-12 Handoff test | Should | Not yet run; needs someone outside the team | owner's guide Section 8 |
| HO-13 Chat Worker under festival accounts | Should | Met; Worker live | chat worker tests, PS-6 |
