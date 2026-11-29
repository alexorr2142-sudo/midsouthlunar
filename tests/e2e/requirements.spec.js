// Week 13 integration tests (IT-4 to IT-11). Each test runs against the
// production build served by `vite preview`, on the phone and desktop projects
// unless it says otherwise. See docs/TEST_PLAN.md for the case catalogue.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'

const event = JSON.parse(readFileSync('src/data/event.json', 'utf8'))
const LANGS = ['en', 'zh', 'zh-Hant', 'th', 'vi', 'ko', 'ja', 'es', 'hi']
const PAGES = ['/', '/schedule', '/vendors', '/visit', '/get-involved', '/about']
const withLang = async (page, code) => page.addInitScript((c) => window.localStorage.setItem('msl-lang', c), code)
const ready = async (page) => {
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('[role=status]')).toHaveCount(0)
}

test.describe('IT-4 Tickets & Visit page (FR-8, FR-11, FR-12)', () => {
  test('keyless Google Map, directions, parking, entrances and accessibility are all there', async ({ page }) => {
    await page.goto('/visit')
    const map = page.locator('iframe')
    await expect(map).toHaveAttribute('src', /^https:\/\/www\.google\.com\/maps\?q=.*Agricenter.*&output=embed$/)
    await expect(map).toHaveAttribute('title', 'Agricenter International')
    await expect(page.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute('href', /google\.com\/maps\/search/)
    await expect(page.getByText(event.venue.address).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Parking and entrances' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Accessibility', exact: true })).toBeVisible()
  })

  test('FAQ has nine questions that open and close with the keyboard', async ({ page }) => {
    await page.goto('/visit')
    const faq = page.locator('#faq ~ div details')
    await expect(faq).toHaveCount(9)
    const parking = faq.filter({ hasText: 'Where do I park' })
    await parking.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(parking).toHaveAttribute('open', '')
    await expect(parking).toContainText('Parking is free')
    await page.keyboard.press('Enter')
    await expect(parking).not.toHaveAttribute('open', '')
  })

  test('venue zone map lists every area and links to that area\'s schedule', async ({ page }) => {
    await page.goto('/visit')
    const map = page.getByTestId('venue-map')
    await expect(map.getByRole('img', { name: 'Festival layout' })).toBeVisible()
    await expect(map.getByTestId('zone-item')).toHaveCount(5)
    await map.getByTestId('zone-link-market').click()
    await expect(page).toHaveURL(/\/schedule\?stage=market$/)
    const items = page.getByTestId('schedule-item')
    await expect(items.first()).toBeVisible()
    for (const el of await items.all()) await expect(el).toHaveAttribute('data-stage', 'market')
  })
})

test.describe('IT-5 add to calendar (FR-9)', () => {
  test('Home: Google Calendar links for both days and a two-day .ics download', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('add-to-calendar').click()
    const menu = page.getByRole('menu')
    const google = menu.getByRole('menuitem', { name: /Google Calendar/ })
    await expect(google).toHaveCount(2)
    for (const [i, day] of [[0, '20270205'], [1, '20270206']]) {
      const url = new URL(await google.nth(i).getAttribute('href'))
      expect(url.hostname).toBe('calendar.google.com')
      expect(url.searchParams.get('dates')).toContain(day)
      expect(url.searchParams.get('location')).toContain('7777 Walnut Grove')
    }
    const [download] = await Promise.all([page.waitForEvent('download'), menu.getByRole('menuitem', { name: /\.ics/ }).click()])
    expect(download.suggestedFilename()).toMatch(/\.ics$/)
    const body = readFileSync(await download.path(), 'utf8')
    expect(body).toMatch(/^BEGIN:VCALENDAR\r\n/)
    expect(body.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(body).toContain('END:VCALENDAR')
  })

  test('Schedule: a single item exports one event at its own time', async ({ page }) => {
    await page.goto('/schedule?day=day1&stage=main')
    const first = page.getByTestId('schedule-item').first()
    await first.getByTestId('add-to-calendar').click()
    const [download] = await Promise.all([page.waitForEvent('download'), first.getByRole('menuitem', { name: /\.ics/ }).click()])
    const body = readFileSync(await download.path(), 'utf8')
    expect(body.match(/BEGIN:VEVENT/g)).toHaveLength(1)
    expect(body).toContain('DTSTART:20270205T160000Z') // 10:00 Central = 16:00 UTC
  })

  test('Escape closes the calendar menu', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('add-to-calendar').click()
    await expect(page.getByRole('menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
  })
})

test.describe('IT-6 cultural education (FR-10)', () => {
  test('Home teaser links to six tradition cards on About', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Learn more about the traditions' }).click()
    await expect(page).toHaveURL(/\/about#traditions$/)
    const cards = page.locator('#traditions article')
    await expect(cards).toHaveCount(6)
    await expect(page.locator('#traditions')).toBeInViewport()
  })
})

test.describe('IT-7 accessibility, WCAG 2.1 AA (NFR-3)', () => {
  for (const lang of ['en', 'zh']) {
    for (const path of PAGES) {
      test(`axe finds no violations on ${path} (${lang})`, async ({ page }) => {
        await withLang(page, lang)
        await page.goto(path)
        await ready(page)
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .exclude('iframe') // third-party Google Map, outside our control
          .analyze()
        const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) e.g. ${v.nodes[0]?.target}`)
        expect(summary).toEqual([])
      })
    }
  }

  test('keyboard: skip link is first and jumps to the main content', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard path checked on desktop')
    await page.goto('/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
  })

  test('the chat assistant opens and closes from the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard path checked on desktop')
    await page.goto('/')
    await page.getByTestId('chat-open').focus()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('chat-open')).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('chat-open')).toHaveAttribute('aria-expanded', 'false')
  })
})

test.describe('IT-8 every page in every language fits a 320 px phone (NFR-2, NFR-4)', () => {
  test.skip(({ isMobile }) => isMobile, 'one run of the matrix is enough; it sets its own viewport')
  test.use({ viewport: { width: 320, height: 640 } })
  for (const lang of LANGS) {
    test(`no horizontal scroll and a translated heading on all six pages (${lang})`, async ({ page }) => {
      await withLang(page, lang)
      for (const path of PAGES) {
        await page.goto(path)
        await ready(page)
        await expect(page.locator('html')).toHaveAttribute('lang', lang === 'zh' ? 'zh-Hans' : lang)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${path} overflows by ${overflow}px in ${lang}`).toBeLessThanOrEqual(0)
        const h1 = await page.getByRole('heading', { level: 1 }).textContent()
        expect(h1.trim().length, `${path} heading empty in ${lang}`).toBeGreaterThan(0)
        if (lang !== 'en' && path !== '/') {
          const en = JSON.parse(readFileSync('src/i18n/en.json', 'utf8'))
          const english = { '/schedule': en.schedule.title, '/vendors': en.vendors.title, '/visit': en.visit.title, '/get-involved': en.involved.title, '/about': en.about.title }[path]
          expect(h1.trim(), `${path} heading still English in ${lang}`).not.toBe(english)
        }
      }
    })
  }
})

test.describe('IT-9 privacy: no cookies, no tracking, no personal data (NFR-5)', () => {
  test('browsing every page and switching language sets no cookie and stores only the language', async ({ page, context, baseURL }) => {
    const offsite = []
    page.on('request', (req) => {
      if (req.frame() !== page.mainFrame()) return // the Google Map iframe's own traffic
      const host = new URL(req.url()).hostname
      if (!['localhost', '127.0.0.1'].includes(host) && !req.url().startsWith('blob:') && !req.url().startsWith('data:')) {
        if (!(req.resourceType() === 'document' && host === 'www.google.com')) offsite.push(req.url())
      }
    })
    for (const path of PAGES) { await page.goto(path); await ready(page) }
    await page.locator('[data-testid=lang-select]:visible').selectOption('ja')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja')
    expect(await context.cookies(baseURL)).toEqual([])
    const keys = await page.evaluate(() => Object.keys(window.localStorage))
    expect(keys).toEqual(['msl-lang'])
    expect(offsite).toEqual([])
    expect(await page.locator('form').count()).toBe(0)
    expect(await page.locator('input[type=email], input[type=tel], input[type=password]').count()).toBe(0)
  })
})

test.describe('IT-10 countdown states, including after the festival (FR-3, HO-9)', () => {
  for (const [now, state, text] of [
    ['2027-02-05T09:59:00-06:00', 'before', 'Festival begins in'],
    ['2027-02-06T12:00:00-06:00', 'open', 'Happening now'],
    ['2027-02-05T22:00:00-06:00', 'between', 'See you tomorrow'],
    ['2028-06-01T12:00:00-05:00', 'after', 'Thank you, Memphis'],
  ]) {
    test(`${state} at ${now}`, async ({ page }) => {
      await page.goto(`/?now=${encodeURIComponent(now)}`)
      await expect(page.getByTestId('countdown')).toHaveAttribute('data-state', state)
      await expect(page.getByTestId('countdown')).toContainText(text)
    })
  }
})

test.describe('IT-11 direct links and unknown pages (FR-1)', () => {
  test('a shared filtered link opens straight on the filtered schedule', async ({ page }) => {
    await page.goto('/schedule?day=day2&type=food')
    const items = page.getByTestId('schedule-item')
    await expect(items.first()).toBeVisible()
    for (const el of await items.all()) {
      await expect(el).toHaveAttribute('data-day', 'day2')
      await expect(el).toHaveAttribute('data-type', 'food')
    }
  })

  test('an unknown address shows a friendly page with a way home', async ({ page }) => {
    await page.goto('/tickets-2027')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
    await page.getByRole('link', { name: 'Back to home' }).click()
    await expect(page.getByTestId('countdown')).toBeVisible()
  })
})
