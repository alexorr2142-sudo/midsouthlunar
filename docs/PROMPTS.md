# AI prompt log

One structured prompt per module, following the Role / Context / Task / Constraints / Output format. Each entry records what the AI agent produced and what a human reviewed or changed. The agent used was Claude (Anthropic) working inside the Claude desktop app against this repository; the team's requirements document (Draft 3) was attached as context for every prompt.

---

## Module 0: Project scaffold and deploy pipeline

**Role:** You are a front-end developer setting up a small static website for a community festival, to be maintained later by non-developers.

**Context:** Requirements Draft 3. Static site, no backend. React + Vite + Tailwind. Hosted on GitHub Pages at a github.io project URL now and midsouthlunar.org later. The team wants nothing that needs a paid account or API key.

**Task:** Scaffold the project, configure Tailwind, add client-side routing that survives a page refresh on GitHub Pages, and add a GitHub Actions workflow that builds and deploys on every push to main.

**Constraints:** No secrets. The base path must switch automatically between `/midsouthlunar/` (github.io) and `/` (custom domain). Keep the dependency list short.

**Output:** package.json, vite.config.js, index.html, public/404.html, .github/workflows/deploy.yml.

**Result:** Produced as requested. The agent first wrote the button and card styles as plain CSS classes with `@apply`, which fails under Tailwind 4 ("Cannot apply unknown utility class btn"). **Human fix:** converted them to `@utility` definitions. The agent also had to be told that this session cannot create GitHub repos; Alex created the empty repo by hand.

---

## Module 1: Language toggle (FR-2)

**Role:** You are building internationalization for a bilingual public website.

**Context:** Every page must be available in English and Simplified Chinese with a switcher. The choice must persist as the visitor moves between pages. Data files (schedule, vendors) carry `{en, zh}` objects; UI strings live in dictionary files. A Chinese-reading teammate will review every string before launch.

**Task:** Create a LanguageProvider with a `t(key, vars)` function for UI strings and a `pick(obj)` helper for bilingual data, a toggle button, and en.json / zh.json with all site copy. Draft the Chinese.

**Constraints:** Persist in localStorage but never crash if storage is blocked. Set `<html lang>` so screen readers switch voices. Fall back to English when a key is missing. No i18n library.

**Output:** src/i18n/LanguageContext.jsx, src/i18n/en.json, src/i18n/zh.json, LangToggle component.

**Result:** Works as specified. zh.json is marked `"status": "AI draft, pending review"` in its `_meta` block. **Human review pending:** Dee Dee or Wang to approve the Chinese strings. **Human fix:** on phones the toggle text wrapped onto two lines; added `whitespace-nowrap`.

---

## Module 2: Home page with countdown (FR-3, FR-9)

**Role:** You are building the landing page of a festival site, mobile first.

**Context:** The festival runs Feb 5 and 6, 2027, 10 AM to 9 PM Central. The home page must show dates, venue, a ticket button, and a countdown that switches to "happening now" during opening hours and to a thank-you state afterward. Add-to-calendar is the site's reminder feature.

**Task:** Build the Home page and Countdown component. Put the date logic in a pure function with no React so it can be unit tested. Build an AddToCalendar menu offering Google Calendar and an .ics download.

**Constraints:** Festive red and gold styling with lantern accents. The countdown must handle four states: before, open, between days, after. Allow a `?now=` query parameter so reviewers can preview any state.

**Output:** src/lib/countdown.js, src/lib/calendar.js, src/components/Countdown.jsx, src/components/AddToCalendar.jsx, src/pages/Home.jsx.

**Result:** Produced with the four states and the preview parameter. **Human check:** verified the "between" state exists (after 9 PM on Feb 5 the site says "see you tomorrow" instead of counting down). No changes needed.

---

## Module 3: Schedule with filters (FR-4)

**Role:** You are building a filterable event schedule for a two-day festival.

**Context:** About 24 preliminary schedule items in src/data/schedule.json with day, start, end, stage, type, and bilingual title and description. Filters: day, area (stage), type.

**Task:** Build the Schedule page. Filtering logic must be a pure function. Filters should live in the URL so a filtered view can be shared. Show a count, a clear button, an empty state, and a per-item add-to-calendar button. Group results by day.

**Constraints:** Accessible chip buttons with `aria-pressed`. Live region for the result count. Mobile first.

**Output:** src/lib/filter.js (filterSchedule), src/components/ChipGroup.jsx, src/pages/Schedule.jsx.

**Result:** Produced as specified. **Human fix:** "1 events" was grammatically wrong; added singular strings in both languages.

---

## Module 4: Vendor directory with search (FR-5)

**Role:** You are building a searchable vendor directory.

**Context:** 30 preliminary vendors in src/data/vendors.json with bilingual name and description, category (food, crafts, cultural), and booth number.

**Task:** Build the Vendors page with a text search and category chips, URL-backed state, count, clear, and empty state. Search must match either language so an English-page visitor can type Chinese and vice versa.

**Constraints:** Pure filtering function. Search must be case- and whitespace-insensitive.

**Output:** filterVendors in src/lib/filter.js, src/pages/Vendors.jsx.

**Result:** Produced as specified. **Human fix:** one vendor entry in the demo data had a stray character that broke the JSON; fixed and added a JSON validity check to the build.

---

## Module 5: Tickets & Visit, Get Involved, About (FR-6, FR-7, FR-8, FR-10, FR-11)

**Role:** You are completing the remaining informational pages of the site.

**Context:** Tickets link out to Eventbrite. Vendor and volunteer sign-up link to Google Forms. Visit needs a Google Map embed, parking and accessibility notes, and an FAQ. About needs the mission, organizer, cultural education cards, and contact.

**Task:** Build the three pages from the dictionary content. Use the keyless Google Maps embed (no API key). FAQ as native `<details>` elements.

**Constraints:** No API keys, no third-party scripts. Anchor links from Home (`/about#traditions`, `/get-involved#sponsor`) must scroll to the right section.

**Output:** src/pages/Visit.jsx, src/pages/GetInvolved.jsx, src/pages/About.jsx, ScrollManager in App.jsx.

**Result:** Produced as specified. **Human fix:** a copy-paste error in GetInvolved.jsx used the volunteer label for the vendor button; corrected.

---

## Walkthrough test (Tuesday item 1)

**Prompt:** Write a Playwright script that opens every page at phone and desktop widths, exercises the filters, the search, the language toggle, the empty states, and the "happening now" countdown state, and saves full-page screenshots as evidence.

**Result:** scripts/screenshots.mjs, output in docs/screenshots/. **Human fix:** the script found two language toggles in the DOM (desktop nav plus mobile header) and had to target the visible one. The screenshots revealed the phone header wrapping, fixed in Module 1.

---

## Module 6: Vietnamese, Korean, and Japanese (extends FR-2)

**Role:** You are extending the site's internationalization from two languages to five.

**Context:** The site already has English and Simplified Chinese with a toggle. The team wants Vietnamese, Korean, and Japanese added so the festival reaches more of the Mid-South's Asian communities. UI strings live in dictionaries; data items carry per-language objects.

**Task:** Add vi.json, ko.json, ja.json mirroring en.json exactly; add vi/ko/ja values to every schedule item, vendor, stage, type, category, and event label; replace the two-way toggle with a five-language switcher; set the right `<html lang>` and fonts per language; extend the tests so a missing key in any language fails the build.

**Constraints:** No i18n library. The switcher must work by keyboard and screen reader and fit a phone header. Mark every new dictionary as an AI draft pending review.

**Output:** src/i18n/{vi,ko,ja}.json, updated data files, LanguageContext.jsx with a LANGS table, LangToggle as a native `<select>`, updated unit and integration tests.

**Result:** Produced as specified; 26 unit tests and 14 integration tests pass. **Defect found by the integration test:** on a 390 px phone the wider switcher pushed the menu button off-screen in Vietnamese. **Human fix:** the wordmark now truncates and the switcher has a max width on small screens. Note on culture: the Japanese dictionary says 旧正月 (old new year) rather than 正月, since Japan celebrates the solar New Year; the Vietnamese uses Tết; the Korean uses 설날. All three remain pending review by native readers.

---

## Module 7: Lunar New Year artwork (replaces every emoji)

**Role:** You are an illustrator and front-end developer producing original vector art for a festival website.

**Context:** The site used emoji for icons and a plain red field in the hero. The team wants real Lunar New Year imagery, a goat mascot for the 2027 zodiac year, and festive backgrounds. Everything must stay in the repo as small files with no licensing questions (handoff rule HO-8), and no emoji may remain.

**Task:** Draw an original 30-icon SVG set (lantern, dumpling, dragon, lion, red envelope, brush, drum, tea, firecracker, coin, blossom, cloud, goat, calendar, ticket, pin, globe, chat, send, close, menu, search, fan, knot, scroll, hand, handshake, shop, map, sparkle, hourglass), a paper-cut goat mascot named Yang Yang with two expressions, and a repeating background pattern (auspicious clouds, plum blossoms, small goats, coins) as a data URI with light and dark tints. Replace every emoji in the components and pages.

**Constraints:** Icons use currentColor with a gold accent so they recolor anywhere. Patterns must stay faint enough to keep WCAG AA contrast. No new network requests.

**Output:** src/components/Icon.jsx, src/components/Goat.jsx (mascot + patternDataUri), CSS classes bg-pattern-light / bg-pattern-dark, edits to Layout, Home, Schedule, Vendors, Visit, GetInvolved, About, AddToCalendar.

**Result:** Produced and reviewed on an icon contact sheet (dev-only route /dev/icons). **Human fixes:** the first dragon read as a worm and was redrawn with a head, horn, and whisker; the goat's horns were reshaped to read as horns rather than ears; the body pattern was lightened from 9% to 6% because it competed with text. Lighthouse accessibility stayed at 100 on every page.

---

## Module 8: Yang Yang, the festival chatbot (FR-13, new)

**Role:** You are building a multilingual assistant for a static website with no backend.

**Context:** Visitors should be able to ask about the schedule, vendors, tickets, parking, and accessibility, and about Lunar New Year traditions (Chinese customs, Tết, Seollal, Japan and other countries, the Year of the Goat, greetings). Questions may arrive in English, Chinese, Vietnamese, Korean, or Japanese and must be answered in the language of the question. The site has no server and no API keys (NFR-5, NFR-6). The team chose a hybrid: a built-in engine now, with an optional free-tier Gemini mode that MCCC can switch on later.

**Task:** Write a pure intent engine over the site's own data plus a curated knowledge base in five languages; detect the question's language from its script; build a floating chat panel with the goat mascot; add a Gemini adapter that grounds the model on the same data and falls back to the engine on any error; keep all of it out of the main bundle until opened; write unit and integration tests.

**Constraints:** No new dependencies. No data leaves the browser in built-in mode. The Gemini key, if used, is restricted to the site's domains and documented as public. Nothing may invent events, vendors, or prices.

**Output:** src/lib/chat.js, src/lib/chatStrings.js, src/lib/gemini.js, src/data/knowledge.json (12 topics x 5 languages), src/components/ChatWidget.jsx + ChatPanel.jsx, chat strings in all five dictionaries, tests/unit/chat.test.js, tests/e2e/chat.spec.js, workflow secret wiring.

**Result:** Works in all five languages; 38 unit and 20 integration tests pass. **Human review of the first version found four routing bugs**, each fixed with a test: (1) Chinese "为什么要发红包" went to the generic "what is Lunar New Year" topic because the keyword 为什么 (why) was too broad; (2) Vietnamese "Mua sủi cảo ở đâu" went to tickets because "mua" (buy) matched the tickets intent before the vendor was recognized; (3) Korean "만두는 어디서 사요" did not match the vendor 만두집 because Korean particles glue onto nouns, so matching moved to hangul 2-grams; (4) Japanese "土曜日は何がありますか" matched events whose descriptions ended in ます, so hiragana is now excluded from matching. One more: the Japanese word 今 ("now") inside 今年 ("this year") hijacked a zodiac question. All five are documented as D-7 to D-11 in the test report. Translations of the knowledge base remain pending native review.

## Module 9: Is Gemini actually connected? Cloudflare Worker for the chat service (FR-13, HO-13)

**Role:** You are verifying and completing the hosting of a protected chat service for a static site.

**Context:** After the October 8 refactor the Gemini key lives on a server (`server/`) and the site only knows a public URL from the repo variable `CHAT_API_URL`. Draft 3 of the requirements forbids any server the team has to run, so nobody deployed one, and the README's "optional AI mode" could not be reached from the live site. The team decided (October 9) to allow a free, account-owned hosted function as the one exception, provided it is owned by the festival's accounts and documented for handoff.

**Task:** Prove where the chain breaks without a key (download the deployed JavaScript, run the service with no key and with a dummy key, drive the real panel against the real handler with Google swapped for a stand-in); then package the same service for Cloudflare Workers with identical CORS, rate-limit and grounding behaviour, a workflow that deploys it from repository secrets and skips cleanly when they are missing, contract tests, and a step-by-step setup guide the festival can follow.

**Constraints:** Never put the key in chat, the repo, or a `VITE_` variable; the student may not create the Cloudflare or Google accounts on the festival's behalf. Do not change the browser code or the Node service's behaviour; share code instead of copying it.

**Output:** server/worker.mjs, server/policy.mjs (extracted from http.mjs, re-exported for compatibility), wrangler.jsonc, .github/workflows/chat-worker.yml, tests/unit/chat-worker.test.js (UT-10), docs/CHAT_WIRING_REPORT.md, updates to CHAT_SETUP.md, README.md, TEST_REPORT.md, ARCHITECTURE.md and requirements Draft 4 (HO-13).

**Result:** Live site confirmed to have no AI path (D-12). Chain verified end to end on phone and desktop with a stand-in provider; the Node service and the Worker both reach Google and fail only on the invalid key. 111 unit tests pass. Activation is a six-step checklist for the account owner; the Worker workflow does nothing until the secrets exist.

## Module 10: Week 13 testing lab (requirements check, full test suite, production)

**Role:** You are the test lead for a finished static festival website that is about to be handed to its owner.

**Context:** The site, the chat assistant and the Worker were built in Weeks 5 to 9. The requirements document in the repo was still Draft 3 while the team worked from Draft 4, and Spanish and Hindi had been added since. Week 7 had two test cases per layer.

**Task:** Check every requirement in Draft 4 against the code and list the gaps. Generate test cases from the requirements so that every Must and Should has at least one automated test, in unit, integration and performance layers. Validate each case against the running site before trusting it. Run everything, fix what fails, add production smoke tests and GitHub Actions workflows, write the test plan and report, and prepare the peer-review kit.

**Constraints:** Do not weaken a test to make it pass; when a test and the site disagree, decide which is wrong and say why. Mock Gemini so no quota is spent. Production checks must be read-only. Translations are drafts for native review.

**Output:** tests/unit/requirements.test.js, tests/unit/venue-map.test.jsx, tests/e2e/requirements.spec.js, tests/e2e/perf-ui.spec.js, tests/smoke/prod.spec.js, playwright.prod.config.js, scripts/perf.mjs (all six pages, PT-1 to PT-4), .github/workflows/ci.yml and production-smoke.yml, deploy gate, .vscode/ test workspace, src/components/VenueMap.jsx (FR-12), docs/TEST_PLAN.md, TEST_REPORT.md, PEER_FEEDBACK.md, OWNERS_GUIDE.md (+ Chinese), requirements Draft 5.

**What a human had to fix or decide:** six drafted test cases were wrong (TEST_PLAN.md Section 4), including one Week 7 test that had been treating a content gap as expected behaviour. The team decides whether the AI-drafted Chinese owner's guide and the new FAQ translations go live after native review.

**Result:** 146 unit tests, 88 integration runs and 53 performance checks pass. Nine defects fixed (D-13 to D-21), the largest being a 3.4-second first chat answer on a slow phone (now 0.48 s) and a CORS header on the live chat Worker that trusted every website.
