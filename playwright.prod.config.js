import { defineConfig, devices } from '@playwright/test'

// Production smoke tests (PS-1 to PS-7) against the live GitHub Pages site.
// Run by .github/workflows/production-smoke.yml after every deploy, on a
// daily schedule, and on demand. Locally: npm run test:prod
const PROD_URL = process.env.PROD_URL || 'https://alexorr2142-sudo.github.io/midsouthlunar/'
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined

export default defineConfig({
  testDir: 'tests/smoke',
  timeout: 45000,
  retries: 1,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-prod' }], ['json', { outputFile: 'test-results/prod.json' }]],
  use: {
    baseURL: PROD_URL.endsWith('/') ? PROD_URL : `${PROD_URL}/`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined, proxy },
  },
  projects: [
    { name: 'phone', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
})
