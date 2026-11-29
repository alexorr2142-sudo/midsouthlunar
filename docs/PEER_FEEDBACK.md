# Peer feedback on our testing (Week 13, item 4)

We describe our testing to another project team, they try the live site and read the report, and we change things based on what they say. The Week 7 plan is in `archive/2026-10-07-peer-feedback-plan.md`.

## 1. What we tell them (about 3 minutes)

> Our site is the Mid-South Lunar New Year Festival website: six pages, nine languages, a chat assistant called Yang Yang, hosted free on GitHub Pages.
>
> We turned every Must and Should requirement into at least one automated test. There are four layers. **Unit tests** (146) check the logic and the content files, for example that every schedule item falls inside opening hours and that no API key ever ends up in the code. **Integration tests** (88 runs) drive a real browser as a phone and as a laptop: filtering the schedule, adding the festival to a calendar, an accessibility scan of every page, and every page in every language on a 320-pixel screen. **Performance tests** (53 checks) run Lighthouse on all six pages and time the search, the filters, and the chat assistant. **Production smoke tests** run against the live site after every deploy and every morning.
>
> Testing found nine real problems. The two we would point to: the chat assistant took over three seconds to answer its first question on a slow phone, now under half a second; and the chat server was telling every website it was allowed to read its error messages. The test report lists all nine with the fix for each.
>
> A failing unit or integration test now stops a deploy, so a broken edit cannot reach the live site.

## 2. What we ask them to do

1. Open https://alexorr2142-sudo.github.io/midsouthlunar/ on a phone.
2. Try three tasks without help: find what is on the Main Stage on Saturday, find the parking information, ask Yang Yang where to buy dumplings.
3. Skim `docs/TEST_REPORT.md` (one screen) and `docs/TEST_PLAN.md` Section 6 (the requirements table).
4. Fill in the form below.

## 3. Google Form questions

**Title:** Mid-South Lunar New Year website, testing review

1. Your team name (short answer)
2. Device and browser you used (short answer)
3. Could you do the three tasks? For each: Yes easily / Yes with effort / No
4. Did anything on the site look broken, confusing or slow? (paragraph)
5. After reading the test report: is there something a visitor might do that we did not test? (paragraph)
6. Is any of our tests checking the wrong thing, or too easy to pass? (paragraph)
7. Was the report clear about what passed, what failed, and what we fixed? (Yes / Mostly / No) plus comment
8. If you had to trust this site for a real festival of 20,000 people, what one thing would you want tested first? (paragraph)

## 4. Running the session (10 minutes)

1. Read Section 1 aloud or share it.
2. Do not help while they try the tasks. Note where they hesitate even if they do not mention it.
3. After the form, ask out loud: "Which test would you not trust?" and "What would you test that we didn't?"
4. Copy every answer into the log below, decide what to change, and link the commit.

## 5. Feedback log

| Team | Finding | Decision | What we changed | Commit |
|---|---|---|---|---|
| _to fill in after the session_ | | | | |

## 6. Change rules

- A finding about the site that a visitor would hit gets fixed and gets a test that would have caught it.
- A finding about a missing test gets a new test case in `TEST_PLAN.md` with the next free ID.
- A finding we decide not to act on is still logged, with the reason.
