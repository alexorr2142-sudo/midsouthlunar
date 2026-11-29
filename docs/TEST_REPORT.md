# Test report (Week 13 Thursday lab)

**Project:** Mid-South Lunar New Year Festival website · **Date:** November 29, 2026 · **Team:** Alex Orr, Dee Dee Gan, Gabrielle Richardson, Wang Liao · MIS 7623, University of Memphis
**Test cases:** [TEST_PLAN.md](TEST_PLAN.md) · **Earlier reports:** [archive/](archive/README.md)

## 1. Summary

| Layer | Tool | Cases | Runs | Result |
|---|---|---|---|---|
| Unit | Vitest + Testing Library (jsdom) | UT-1 to UT-18 plus chat server and worker contracts | 146 tests | 146 pass |
| Integration | Playwright, iPhone 13 + Desktop Chrome, against the production build | IT-1 to IT-11, PT-5 | 88 runs (14 skipped by design: keyboard and matrix cases run on one device only) | 88 pass |
| Performance | Lighthouse 13 (mobile, throttled 4G), bundle budgets, Node benchmarks | PT-1 to PT-4 | 53 checks | 53 pass |
| Production smoke | Playwright against the live site | PS-1 to PS-7 | 13 runs | see Section 6 |

Week 7 had 38 unit tests, 20 integration runs and 19 performance checks. This round covers every Must and Should requirement with at least one automated test (traceability table in TEST_PLAN.md, Section 6).

Nine defects were found and fixed (D-13 to D-21, Section 4). Six drafted test cases were wrong and were corrected before they were trusted (TEST_PLAN.md, Section 4).

## 2. Test environment (VS Code)

The repo now opens in VS Code as a ready test workspace (`.vscode/`):

- **Recommended extensions** prompt on open: Vitest Explorer, Playwright Test, Oxc (lint), Tailwind CSS, GitHub Actions.
- **Testing sidebar:** unit tests appear under Vitest, integration tests under Playwright; each can be run or debugged on its own.
- **Tasks** (Terminal → Run Task): unit, integration, performance, everything, production smoke, lint, dev server.
- **Debug configurations:** debug the current unit-test file, run integration tests headed, open the dev site in Chrome.
- Node 22, Vitest 5, Playwright 1.63 (Chromium), Lighthouse 13, axe-core 4.14.

Commands: `npm run test:unit`, `npm run test:e2e`, `npm run test:perf`, `npm run test:all`, `npm run test:prod`.

## 3. Results

### Unit (146)

All pass. New this week: data integrity across the schedule, vendors and venue map (UT-9, UT-11), FAQ topic coverage (UT-10), outbound link safety (UT-12), secret scanning of the source and the built bundle (UT-13), a hot-link check for HO-8 (UT-14), the GitHub Pages deep-link round trip run as real code (UT-15), post-festival behaviour (UT-16), the zone-map component (UT-17), and the chat greeting (UT-18). The worker contract test gained a CORS regression check for D-20.

### Integration (88 runs)

All pass. The two largest new cases:

- **IT-7 accessibility:** 24 axe-core scans (six pages, English and Chinese, phone and desktop) with zero WCAG 2.1 A/AA violations after D-14 was fixed, plus keyboard checks for the skip link and the chat assistant.
- **IT-8 layout matrix:** all six pages in all nine languages at 320 px, the narrowest common phone: 54 page loads, no sideways scrolling, every heading translated and the right `lang` attribute set.

### Performance (53 checks)

| Page | Perf | A11y | Best practices | SEO | LCP (4G) | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home | 100 | 100 | 100 | 100 | 1.5 s | 0 | 61 ms |
| Schedule | 98 | 100 | 100 | 100 | 2.0 s | 0 | 81 ms |
| Vendors | 99 | 100 | 100 | 100 | 1.9 s | 0 | 28 ms |
| Tickets & Visit | 99 | 100 | 100 | 100 | 1.8 s | 0 | 22 ms |
| Get Involved | 99 | 100 | 100 | 100 | 1.7 s | 0 | 17 ms |
| About | 99 | 100 | 100 | 100 | 1.7 s | 0 | 33 ms |

| Budget | Actual | Threshold |
|---|---|---|
| Main JS bundle, raw / gzip | 306 kB / 98 kB | < 350 / 110 kB |
| Largest lazy chunk (chat engine), gzip | 57.5 kB | < 70 kB |
| Largest language file, gzip | 4.8 kB | < 25 kB |
| Home first load (HTML + CSS + JS), gzip | 106 kB | < 150 kB |
| Vendor search, 600 rows, worst case | 6.7 ms | < 100 ms |
| Schedule filter, 520 items, worst case | 0.18 ms | < 100 ms |
| Yang Yang first answer, cold | **23 ms** (was 1,233 ms) | < 200 ms |
| Yang Yang p95 over 210 questions | 6.9 ms (was 19.5 ms) | < 50 ms |
| Browser, 4x CPU: language switch / filter / first chat answer | 0.54 s / 0.27 s / **0.48 s** (was 3.4 s) | < 1.5 / 0.5 / 1.5 s |

Raw output: `docs/perf/perf.json` and one Lighthouse HTML report per page in `docs/perf/`.

## 4. Failures found and fixes applied

| ID | Found by | What was wrong | Fix |
|---|---|---|---|
| D-13 | UT-9, then IT-4 | The "New Year Market" stage had no schedule items, so its filter chip and the new zone-map link always showed an empty list. The Week 7 tests had quietly used this as their "empty state" example | Added the market to both days' schedules in nine languages; tests now use an impossible filter for the empty state |
| D-14 | IT-7 (axe-core) | On tablet and desktop the logo link's accessible name ("Mid-South Lunar New Year") did not include its visible subtitle, failing WCAG 2.5.3 Label in Name. Lighthouse's 100 accessibility score did not catch it | Removed the overriding `aria-label` so the visible text is the name, and marked the subtitle's language |
| D-15 | UT-10 | FR-11 lists parking, food and accessibility as FAQ topics; the FAQ had none of the three | Three new questions in all nine languages (now nine questions) |
| D-16 | Traceability review | HO-11, a Must, had no owner's guide at all | `docs/OWNERS_GUIDE.md` and a Chinese draft `OWNERS_GUIDE.zh.md` |
| D-17 | Traceability review | The requirements document in the repo was Draft 3, two versions old (no chatbot, two languages) | Draft 5 written and stored in `docs/requirements/` |
| D-18 | UT-18 | Yang Yang's greeting told visitors it understood seven languages; the site has nine | All nine greetings list all nine languages |
| D-19 | PT-4, PT-5 | The first chat answer of a visit took 1.2 s in Node and 3.4 s in a browser on a slowed CPU, because each keyword built its own Unicode regular expression | Words are matched with plain string search on space-separated text. Cold answer about 20 ms, browser 0.48 s, all 30 chat tests unchanged |
| D-20 | PS-6, against the live chat service | The Cloudflare Worker refused unknown websites (403) but still echoed their origin in the CORS header, so any site could read its error replies | Only allowed origins are echoed; regression test added; live after the next Worker deploy |
| D-21 | PT-1 | Lighthouse SEO was 91 on every page: there was no `robots.txt`, so the request fell through to the app's HTML | Added `public/robots.txt`; SEO now 100. It takes effect for crawlers once the site is served from midsouthlunar.org |

Also: the zone map for FR-12 (previously a stretch goal) was built, three lint warnings were cleared, and two stale "seven languages" comments were corrected.

## 5. What was not tested, and why

- **Real phones.** Phone results are emulated (iPhone 13 profile, 320 px matrix, 4x CPU slowdown). The peer team round uses real phones.
- **Translation quality.** Tests prove every string exists in nine languages, not that it reads well. Chinese review is Dee Dee or Wang; the other languages still need native readers.
- **Live Gemini answers.** Gemini calls are mocked in tests so no quota is spent. PS-6 checks the live service is up; PS-5 checks the live chat answers.
- **Accounts and recovery (HO-1 to HO-6).** Process items for the team, listed in the owner's guide.
- **HO-12 handoff test.** Needs someone outside the team; steps are in the owner's guide, Section 8.

## 6. Production (GitHub Actions)

| Workflow | When it runs | What it does |
|---|---|---|
| `deploy.yml` Build and deploy to GitHub Pages | Every push to `main` | Unit tests, then integration tests, then build and publish. A failing test stops the deploy and the live site keeps the last good version |
| `production-smoke.yml` Production smoke test | After every deploy, daily at 7:17 AM Central, on demand | PS-1 to PS-7 against the live URL on phone and desktop; results table in the run summary; report kept 30 days |
| `ci.yml` CI | Every push and pull request | Lint, unit, integration and performance jobs in parallel; Playwright and Lighthouse reports as artifacts |
| `chat-worker.yml` Deploy Yang Yang chat service | Changes to the chat server or site data | Unit tests, Worker deploy, Gemini probe, smoke test |

**Pre-deploy run from the test environment (November 29):** the smoke suite against the live site passed PS-1 to PS-5 on both devices. PS-6 failed and found D-20. PS-7 failed as expected, because this release was not deployed yet; it passing after the push is how we confirm the new build is live.

**Production runs after the push:** see the Actions tab, https://github.com/alexorr2142-sudo/midsouthlunar/actions

**Live site:** https://alexorr2142-sudo.github.io/midsouthlunar/

## 7. Peer feedback

See [PEER_FEEDBACK.md](PEER_FEEDBACK.md): the testing summary we showed the other team, the questions we asked, their answers, and what we changed.
