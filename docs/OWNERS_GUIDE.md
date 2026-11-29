# Owner's guide: Mid-South Lunar New Year Festival website

*For MCCC staff and volunteers. No coding needed. Chinese version: [OWNERS_GUIDE.zh.md](OWNERS_GUIDE.zh.md).*

The website is a set of text files in a GitHub repository. When you save a change in GitHub, a robot (GitHub Actions) checks it, builds the site, and publishes it. About two minutes later the change is live. Nothing runs on a server you have to look after, and there is no database or login.

- **Live site:** https://midsouthlunar.org (until the domain is connected: https://alexorr2142-sudo.github.io/midsouthlunar/)
- **Code and content:** https://github.com/alexorr2142-sudo/midsouthlunar (moves to the festival GitHub organization at handoff)

## 1. Every account, and what it is for

All of these belong to the **festival Google account**, never to a person.

| Account | What it is for | What breaks if it lapses |
|---|---|---|
| Festival Google account | Signs in to everything below; receives renewal and security emails | Nothing right away, but you lose the keys to everything else |
| GitHub (festival organization) | Holds the website files and publishes the site for free (GitHub Pages) | Site can no longer be edited |
| Domain registrar for midsouthlunar.org | The web address. Renews once a year | The address stops working. The github.io address still works |
| Google Forms and Sheets | Vendor application and volunteer sign-up, plus their responses | Sign-up buttons show "coming soon" |
| Eventbrite | Ticket sales and ticket reminder emails | Ticket button shows "coming soon" |
| Cloudflare (optional) | Runs the AI side of the Yang Yang chat assistant | Chat falls back to its built-in answers. The site is fine |
| Google AI Studio (optional) | The Gemini key used by the chat assistant. Set a spending cap | Same as above |

Write the renewal date, yearly cost, and who pays for the domain here: **Renews: ________ Cost: ________ Paid by: ________**

## 2. Change a vendor

1. Open the repository on GitHub and sign in with the festival account.
2. Click into `src/data/vendors.json`, then click the pencil icon (Edit this file).
3. Find the vendor by its English name with Ctrl+F (Cmd+F on a Mac).
4. Change the text between the quotation marks. Keep the quotation marks, commas, and brackets exactly as they are.
5. Every vendor has a name and description in nine languages (`en`, `zh`, `zh-Hant`, `th`, `vi`, `ko`, `ja`, `es`, `hi`). If you only have English, copy the English text into the other eight for now so the check passes, and ask a translator later.
6. Click **Commit changes**, write a short note like "Update Golden Wok booth number", and commit to `main`.
7. Open the **Actions** tab. A yellow dot means it is working, a green check means the change is live, and a red X means something is wrong (see Section 7).

To **add** a vendor, copy a whole existing vendor block from `{` to `},`, paste it below, give it a new `id` (for example `v31`), and change the text. `category` must be `food`, `crafts`, or `cultural`.

## 3. Change a schedule item

Same steps, in `src/data/schedule.json`. Each item has `day` (`day1` = Friday Feb 5, `day2` = Saturday Feb 6), `start` and `end` in 24-hour time (`14:30`), a `stage` (`main`, `pavilion`, `food`, `garden`, `market`), and a `type` (`performance`, `food`, `culture`, `family`). Times must fall inside opening hours, 10:00 to 21:00. The automatic check rejects anything else.

## 4. Change the ticket and form links

Open `src/data/event.json` and find the `links` section:

```json
"links": {
  "tickets": "",
  "vendorForm": "",
  "volunteerForm": "",
  ...
}
```

Paste the link between the quotation marks. The site only accepts:

- **tickets:** an Eventbrite event page, for example `https://www.eventbrite.com/e/mid-south-lunar-new-year-tickets-123456789`
- **vendorForm / volunteerForm:** a Google Form link, `https://forms.gle/...` or `https://docs.google.com/forms/d/.../viewform`

A blank link shows a "will be announced" message instead of a broken button. That is on purpose.

## 5. Get the site ready for next year (2028)

Everything that changes each year is in the data files, not in the code:

- `src/data/event.json`: `year`, `zodiac`, `start`, `end`, the two `days`, the `links`, and the venue map (`venueMap`)
- `src/data/schedule.json` and `src/data/vendors.json`: the new lineup
- The countdown, the "happening now" banner, the thank-you message after the festival, and the calendar buttons all read these dates automatically.

## 6. Renew the domain

The registrar emails the festival account about 30 days before renewal. Sign in, confirm the card on file belongs to MCCC (not a former volunteer), and renew. Leave the DNS records alone; they point the address at GitHub Pages.

## 7. If something goes wrong

| What you see | What to do |
|---|---|
| Red X in the Actions tab after an edit | Click it and read the first red line. Usually a missing comma or quotation mark, or a language missing from a new item. Fix the file the same way you edited it. The live site keeps showing the last good version until it passes |
| Site does not load at midsouthlunar.org | Try the github.io address. If that works, the domain lapsed or DNS changed: check the registrar. If neither works, check https://www.githubstatus.com |
| Chat assistant only gives short built-in answers | The AI side is off or out of free quota. The site still works. To check: open the **Deploy Yang Yang chat service** workflow and run it |
| You need to turn the AI chat off | In GitHub, Settings, Secrets and variables, Actions, Variables: set `CHAT_API_URL` to a single space, then re-run **Build and deploy to GitHub Pages** |
| The Gemini key may have leaked | Create a new key in Google AI Studio, replace the `GEMINI_API_KEY` secret in GitHub, and re-run the chat service workflow. Delete the old key |

**Who to call:** ________________ (MCCC web contact) · Backup: ________________

## 8. Before you hand this guide to someone new

Do the handoff test (requirement HO-12): someone who has never edited the site follows Section 2 to change one vendor's booth number, with nobody helping, and confirms the change is live. If they get stuck, fix this guide where they got stuck.
