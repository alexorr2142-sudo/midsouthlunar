// Production smoke tests. They only read the live site, so they are safe to run
// any time. Paths are relative to PROD_URL (no leading slash) so the same file
// works on the github.io project URL and on midsouthlunar.org.
import { test, expect } from '@playwright/test'

const CHAT_STATUS = process.env.CHAT_STATUS_URL || 'https://midsouthlunar-chat.midsouthlunar.workers.dev/api/chat/status'
const PAGES = [['', null], ['schedule', 'Schedule'], ['vendors', 'Vendors'], ['visit', 'Tickets & Visit'], ['get-involved', 'Get Involved'], ['about', 'About the Festival']]

test.describe('PS production smoke', () => {
  test('PS-1 Home loads over HTTPS with the festival facts and no console errors', async ({ page, baseURL }) => {
    const errors = []
    page.on('console', (m) => { if (m.type() === 'error' && !/google|gstatic|maps/i.test(m.text())) errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(e.message))
    const res = await page.goto('')
    expect(new URL(baseURL).protocol).toBe('https:')
    expect(res.status()).toBe(200)
    await expect(page).toHaveTitle(/Mid-South Lunar New Year Festival/)
    await expect(page.getByTestId('hero-dates')).toContainText('2027')
    await expect(page.getByTestId('hero-venue')).toContainText('Agricenter')
    await expect(page.getByTestId('countdown')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('PS-2 every page opens from a direct link (GitHub Pages 404 redirect)', async ({ page }) => {
    for (const [path, h1] of PAGES) {
      await page.goto(path)
      if (h1) await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1)
      else await expect(page.getByTestId('countdown')).toBeVisible()
    }
  })

  test('PS-3 a shared filtered schedule link keeps its filters (D-6)', async ({ page }) => {
    await page.goto('schedule?day=day2&type=performance')
    const items = page.getByTestId('schedule-item')
    await expect(items.first()).toBeVisible()
    for (const el of await items.all()) {
      await expect(el).toHaveAttribute('data-day', 'day2')
      await expect(el).toHaveAttribute('data-type', 'performance')
    }
    await expect(page).toHaveURL(/schedule\?day=day2&type=performance/)
  })

  test('PS-4 language choice switches the page and survives a reload', async ({ page }) => {
    await page.goto('vendors')
    await page.locator('[data-testid=lang-select]:visible').selectOption('zh')
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans')
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('Vendors')
  })

  test('PS-5 Yang Yang answers on the live site', async ({ page }) => {
    await page.goto('visit')
    await page.getByTestId('chat-open').click()
    await page.getByTestId('chat-input').fill('where is the address of the event')
    await page.getByTestId('chat-send').click()
    await expect(page.getByTestId('chat-bot').nth(1)).toContainText('7777 Walnut Grove', { timeout: 30000 })
  })

  test('PS-6 the chat service is up and only accepts the festival site', async ({ request, baseURL }) => {
    test.skip(test.info().project.name !== 'desktop', 'service checks run once')
    const origin = new URL(baseURL).origin
    const status = await request.get(CHAT_STATUS, { headers: { Origin: origin } })
    expect(status.status()).toBe(200)
    expect(await status.json()).toHaveProperty('enabled')
    expect(status.headers()['access-control-allow-origin']).toBe(origin)
    const stranger = await request.get(CHAT_STATUS, { headers: { Origin: 'https://example.com' } })
    expect(stranger.headers()['access-control-allow-origin']).not.toBe('https://example.com')
  })

  test('PS-7 this release is live: venue map and the nine-question FAQ', async ({ page }) => {
    await page.goto('visit')
    await expect(page.getByTestId('venue-map')).toBeVisible()
    await expect(page.getByTestId('zone-item')).toHaveCount(5)
    await expect(page.locator('#faq ~ div details')).toHaveCount(9)
  })
})
