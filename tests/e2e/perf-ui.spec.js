// Test case PT-5 (NFR-2): how fast the site feels in a real browser, measured
// from the visitor's action to the visible result. Desktop project only, with
// a 4x CPU slowdown to stand in for a mid-range phone.
import { test, expect } from '@playwright/test'

const BUDGET = { languageMs: 1500, filterMs: 500, chatMs: 1500 }

test.describe('PT-5 interaction speed under 4x CPU throttling', () => {
  test.skip(({ isMobile }) => isMobile, 'measured once, on the desktop project with CPU throttling')

  test.beforeEach(async ({ page }) => {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  })

  test('switching language shows the translated page quickly', async ({ page }, info) => {
    await page.goto('/schedule')
    await expect(page.getByTestId('schedule-item').first()).toBeVisible()
    const t0 = Date.now()
    await page.locator('[data-testid=lang-select]:visible').selectOption('ko')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('일정')
    const ms = Date.now() - t0
    info.annotations.push({ type: 'measure', description: `language switch ${ms} ms` })
    expect(ms).toBeLessThan(BUDGET.languageMs)
  })

  test('a schedule filter updates the list quickly', async ({ page }, info) => {
    await page.goto('/schedule')
    await expect(page.getByTestId('schedule-item').first()).toBeVisible()
    const t0 = Date.now()
    await page.getByTestId('filter-stage').locator('[data-value=market]').click()
    await expect(page.getByTestId('schedule-count')).toHaveText('2 events')
    const ms = Date.now() - t0
    info.annotations.push({ type: 'measure', description: `filter ${ms} ms` })
    expect(ms).toBeLessThan(BUDGET.filterMs)
  })

  test('Yang Yang answers the first question of a visit quickly', async ({ page }, info) => {
    await page.goto('/')
    await page.getByTestId('chat-open').click()
    await expect(page.getByTestId('chat-input')).toBeVisible()
    await page.getByTestId('chat-input').fill('What is on Saturday?')
    const t0 = Date.now()
    await page.getByTestId('chat-send').click()
    await expect(page.getByTestId('chat-bot').nth(1)).toContainText('Feb')
    const ms = Date.now() - t0
    info.annotations.push({ type: 'measure', description: `first chat answer ${ms} ms` })
    expect(ms).toBeLessThan(BUDGET.chatMs)
  })
})
