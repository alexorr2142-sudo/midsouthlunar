/**
 * Performance test cases PT-1 to PT-4 (see docs/TEST_PLAN.md).
 *
 * PT-1  Lighthouse on a simulated phone over throttled 4G for all six pages:
 *       performance, accessibility, best-practices and SEO scores, plus
 *       LCP, CLS and total blocking time.
 * PT-2  Bundle budgets: main bundle, every lazy chunk, every language file,
 *       and the total first-load weight of Home.
 * PT-3  Search and filter speed at 20x the demo data.
 * PT-4  Yang Yang built-in answer time across all nine languages.
 *
 * Usage: node scripts/perf.mjs            (expects `vite preview` on :4173, or starts one)
 * Writes docs/perf/perf.json and Lighthouse reports and prints a pass/fail table.
 */
import { spawn, execSync } from 'node:child_process'
import { readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import lighthouse from 'lighthouse'
import { launch } from 'chrome-launcher'
import { filterVendors, filterSchedule } from '../src/lib/filter.js'
import vendors from '../src/data/vendors.json' with { type: 'json' }
import schedule from '../src/data/schedule.json' with { type: 'json' }

const BASE = process.env.PERF_BASE || 'http://localhost:4173'
const CHROME = process.env.CHROME_PATH || undefined
const THRESH = { performance: 90, accessibility: 90, 'best-practices': 90, seo: 90, lcpMs: 3000, cls: 0.1, tbtMs: 200, bundleKb: 350, bundleGzipKb: 110, chunkGzipKb: 70, localeGzipKb: 25, firstLoadGzipKb: 150, filterMs: 100, chatP95Ms: 50, chatColdMs: 200 }
mkdirSync('docs/perf', { recursive: true })
const results = []
const record = (id, name, actual, threshold, pass) => results.push({ id, name, actual, threshold, pass })

// Start a preview server if none is running.
let server
try { await fetch(BASE) } catch {
  execSync('npm run build', { stdio: 'inherit' })
  server = spawn('npx', ['vite', 'preview', '--port', '4173', '--strictPort'], { stdio: 'ignore' })
  for (let i = 0; i < 40; i++) { try { await fetch(BASE); break } catch { await new Promise((r) => setTimeout(r, 250)) } }
}

// PT-1 Lighthouse, mobile emulation with simulated 4G throttling (Lighthouse default).
const chrome = await launch({ chromePath: CHROME, chromeFlags: ['--headless=new', '--no-sandbox'] })
for (const [label, path] of [['Home', '/'], ['Schedule', '/schedule'], ['Vendors', '/vendors'], ['Visit', '/visit'], ['GetInvolved', '/get-involved'], ['About', '/about']]) {
  const cats = ['performance', 'accessibility', 'best-practices', 'seo']
  const r = await lighthouse(BASE + path, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: cats, formFactor: 'mobile', screenEmulation: { mobile: true, width: 390, height: 844, deviceScaleFactor: 3 } })
  for (const c of cats) {
    const score = Math.round(r.lhr.categories[c].score * 100)
    record('PT-1', `${label}: Lighthouse ${c}`, score, `>= ${THRESH[c]}`, score >= THRESH[c])
  }
  const a = r.lhr.audits
  const lcp = Math.round(a['largest-contentful-paint'].numericValue)
  const cls = +a['cumulative-layout-shift'].numericValue.toFixed(3)
  const tbt = Math.round(a['total-blocking-time'].numericValue)
  record('PT-1', `${label}: LCP on throttled 4G (ms)`, lcp, `< ${THRESH.lcpMs}`, lcp < THRESH.lcpMs)
  record('PT-1', `${label}: cumulative layout shift`, cls, `< ${THRESH.cls}`, cls < THRESH.cls)
  record('PT-1', `${label}: total blocking time (ms)`, tbt, `< ${THRESH.tbtMs}`, tbt < THRESH.tbtMs)
  writeFileSync(`docs/perf/lighthouse-${label.toLowerCase()}.json`, JSON.stringify(r.lhr))
  writeFileSync(`docs/perf/lighthouse-${label.toLowerCase()}.html`, r.report?.[0] ?? (await import('lighthouse')).generateReport(r.lhr, 'html'))
}
await chrome.kill()

// PT-2a Bundle budget.
const assets = readdirSync('dist/assets').filter((f) => f.endsWith('.js'))
const main = assets.find((f) => f.startsWith('index-'))
const raw = statSync(`dist/assets/${main}`).size / 1024
const gz = gzipSync(readFileSync(`dist/assets/${main}`)).length / 1024
record('PT-2', 'Main JS bundle raw (kB)', +raw.toFixed(1), `< ${THRESH.bundleKb}`, raw < THRESH.bundleKb)
record('PT-2', 'Main JS bundle gzip (kB)', +gz.toFixed(1), `< ${THRESH.bundleGzipKb}`, gz < THRESH.bundleGzipKb)
record('PT-2', 'Page chunks (count)', assets.length - 1, 'info', true)
const gzKb = (f) => gzipSync(readFileSync(`dist/assets/${f}`)).length / 1024
const lazy = assets.filter((f) => f !== main)
const locales = lazy.filter((f) => /^(zh|zh-Hant|th|vi|ko|ja|es|hi)-/.test(f))
const biggestChunk = lazy.filter((f) => !locales.includes(f)).map((f) => [f, gzKb(f)]).sort((a, b) => b[1] - a[1])[0]
record('PT-2', `Largest lazy chunk gzip (kB, ${biggestChunk[0].split('-')[0]})`, +biggestChunk[1].toFixed(1), `< ${THRESH.chunkGzipKb}`, biggestChunk[1] < THRESH.chunkGzipKb)
const biggestLocale = locales.map((f) => [f, gzKb(f)]).sort((a, b) => b[1] - a[1])[0]
if (biggestLocale) record('PT-2', `Largest language file gzip (kB, ${biggestLocale[0].replace(/-[^-]+\.js$/, '')})`, +biggestLocale[1].toFixed(1), `< ${THRESH.localeGzipKb}`, biggestLocale[1] < THRESH.localeGzipKb)
const css = readdirSync('dist/assets').filter((f) => f.endsWith('.css'))
const firstLoad = gz + css.reduce((n, f) => n + gzKb(f), 0) + gzipSync(readFileSync('dist/index.html')).length / 1024
record('PT-2', 'Home first-load weight, HTML + CSS + JS gzip (kB)', +firstLoad.toFixed(1), `< ${THRESH.firstLoadGzipKb}`, firstLoad < THRESH.firstLoadGzipKb)

// PT-2b Filter speed over a 600-row synthetic vendor list (20x the demo data).
const big = Array.from({ length: 600 }, (_, i) => {
  const v = vendors.items[i % vendors.items.length]
  return { ...v, id: `${v.id}-${i}`, name: { en: `${v.name.en} ${i}`, zh: `${v.name.zh}${i}` }, booth: `${v.booth}-${i}` }
})
const queries = ['dumpling', '饺子', 'M4', 'tea', 'zzzz', '  golden   wok ']
let worst = 0
for (const q of queries) {
  for (const category of ['all', 'food', 'crafts']) {
    const t0 = performance.now()
    for (let i = 0; i < 20; i++) filterVendors(big, { query: q, category })
    const per = (performance.now() - t0) / 20
    worst = Math.max(worst, per)
  }
}
record('PT-3', `filterVendors over ${big.length} rows, worst case (ms)`, +worst.toFixed(2), `< ${THRESH.filterMs}`, worst < THRESH.filterMs)

// PT-3b Schedule filter over 20x the demo schedule.
const bigSchedule = Array.from({ length: schedule.items.length * 20 }, (_, i) => ({ ...schedule.items[i % schedule.items.length], id: `s${i}` }))
let worstSched = 0
for (const f of [{}, { day: 'day2' }, { day: 'day1', stage: 'main', type: 'performance' }, { stage: 'market' }]) {
  const t0 = performance.now()
  for (let i = 0; i < 20; i++) filterSchedule(bigSchedule, f)
  worstSched = Math.max(worstSched, (performance.now() - t0) / 20)
}
record('PT-3', `filterSchedule over ${bigSchedule.length} items, worst case (ms)`, +worstSched.toFixed(2), `< ${THRESH.filterMs}`, worstSched < THRESH.filterMs)

// PT-4 Built-in chat engine: every starter question in every language, plus
// free-text questions, 5 rounds each. p95 must stay well under a frame budget.
// chat.js imports JSON the Vite way, so load it through Vite's SSR loader.
const { createServer } = await import('vite')
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { answer, SUGGESTIONS } = await vite.ssrLoadModule('/src/lib/chat.js')
const extra = ['where is the festival', 'is parking free', 'what is the zodiac for 2027', 'when does it open on Friday', 'tell me about lion dance', 'something unrelated entirely']
const qs = [...Object.entries(SUGGESTIONS).flatMap(([lang, list]) => list.map((q) => [q, lang])), ...extra.map((q) => [q, 'en'])]
// Cold start: the very first question of a visit (D-19 made this ~1.2 s).
const c0 = performance.now(); answer('What is on Saturday?', { lang: 'en' }); const cold = performance.now() - c0
record('PT-4', 'Yang Yang first answer of a visit, cold (ms)', +cold.toFixed(1), `< ${THRESH.chatColdMs}`, cold < THRESH.chatColdMs)
const times = []
for (let round = 0; round < 5; round++) for (const [q, lang] of qs) { const t0 = performance.now(); answer(q, { lang }); times.push(performance.now() - t0) }
times.sort((a, b) => a - b)
const p95 = times[Math.floor(times.length * 0.95)]
record('PT-4', `Yang Yang built-in answer p95 over ${times.length} questions (ms)`, +p95.toFixed(2), `< ${THRESH.chatP95Ms}`, p95 < THRESH.chatP95Ms)
record('PT-4', 'Yang Yang built-in answer, slowest (ms)', +times.at(-1).toFixed(2), 'info', true)
await vite.close()

writeFileSync('docs/perf/perf.json', JSON.stringify(results, null, 2))
const w = Math.max(...results.map((r) => r.name.length))
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.id}  ${r.name.padEnd(w)}  ${String(r.actual).padStart(8)}  (${r.threshold})`)
server?.kill()
process.exit(results.some((r) => !r.pass) ? 1 : 0)
