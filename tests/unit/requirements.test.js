// Week 13 requirement-coverage unit tests. Each describe block names the test
// case ID from docs/TEST_PLAN.md and the requirement it verifies.
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, extname } from 'node:path'
import { execSync } from 'node:child_process'
import event from '../../src/data/event.json'
import schedule from '../../src/data/schedule.json'
import vendors from '../../src/data/vendors.json'
import { LANG_CODES } from '../../src/i18n/LanguageContext.jsx'
import { externalLink } from '../../src/lib/links.js'
import { getEventState } from '../../src/lib/countdown.js'

const dicts = Object.fromEntries(LANG_CODES.map((c) => [c, JSON.parse(readFileSync(`src/i18n/${c}.json`, 'utf8'))]))
const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
const langMapComplete = (o) => LANG_CODES.every((c) => typeof o?.[c] === 'string' && o[c].trim().length > 0)

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else out.push(p)
  }
  return out
}

describe('UT-9 content data integrity (FR-4, FR-5, HO-10)', () => {
  const dayIds = event.days.map((d) => d.id)
  const stages = Object.keys(event.stages)
  const types = Object.keys(event.types)

  it('every schedule item has a unique id, a real day, stage and type', () => {
    const ids = schedule.items.map((it) => it.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const it of schedule.items) {
      expect(dayIds, it.id).toContain(it.day)
      expect(stages, it.id).toContain(it.stage)
      expect(types, it.id).toContain(it.type)
      expect(langMapComplete(it.title), `${it.id} title`).toBe(true)
      expect(langMapComplete(it.description), `${it.id} description`).toBe(true)
    }
  })

  it('every schedule item starts before it ends and sits inside opening hours', () => {
    for (const it of schedule.items) {
      const day = event.days.find((d) => d.id === it.day)
      expect(it.start, it.id).toMatch(/^\d{2}:\d{2}$/)
      expect(toMin(it.start), it.id).toBeLessThan(toMin(it.end))
      expect(toMin(it.start), it.id).toBeGreaterThanOrEqual(toMin(day.open))
      expect(toMin(it.end), it.id).toBeLessThanOrEqual(toMin(day.close))
    }
  })

  it('both festival days and every stage and type have at least one item', () => {
    for (const d of dayIds) expect(schedule.items.some((it) => it.day === d), d).toBe(true)
    for (const s of stages) expect(schedule.items.some((it) => it.stage === s), s).toBe(true)
    for (const t of types) expect(schedule.items.some((it) => it.type === t), t).toBe(true)
  })

  it('vendors have unique ids and booths, a known category, and nine-language text', () => {
    const cats = Object.keys(event.vendorCategories)
    const ids = vendors.items.map((v) => v.id)
    const booths = vendors.items.map((v) => v.booth)
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(booths).size).toBe(booths.length)
    for (const v of vendors.items) {
      expect(cats, v.id).toContain(v.category)
      expect(langMapComplete(v.name), `${v.id} name`).toBe(true)
      expect(langMapComplete(v.description), `${v.id} description`).toBe(true)
    }
  })

  it('year-specific facts live in event.json and agree with each other (HO-10)', () => {
    expect(new Date(event.start).getFullYear()).toBe(event.year)
    expect(event.start.startsWith(event.days[0].date)).toBe(true)
    expect(event.end.startsWith(event.days.at(-1).date)).toBe(true)
    expect(event.timezone).toBe('America/Chicago')
    expect(langMapComplete(event.zodiac)).toBe(true)
  })
})

describe('UT-10 FAQ covers the required attendee topics (FR-11)', () => {
  const topics = { hours: /hours/i, pricing: /admission|fee|price/i, parking: /park/i, food: /food/i, accessibility: /accessib|wheelchair/i, weather: /weather/i }
  it('the English FAQ asks about hours, pricing, parking, food, accessibility and weather', () => {
    const text = dicts.en.visit.faq.map((f) => `${f.q} ${f.a}`)
    for (const [topic, re] of Object.entries(topics)) {
      expect(dicts.en.visit.faq.some((f) => re.test(f.q)), `no FAQ question about ${topic}`).toBe(true)
    }
    expect(text.length).toBeGreaterThanOrEqual(6)
  })
  it('every language has the same number of non-empty FAQ entries', () => {
    for (const c of LANG_CODES) {
      expect(dicts[c].visit.faq, c).toHaveLength(dicts.en.visit.faq.length)
      for (const f of dicts[c].visit.faq) { expect(f.q.trim(), c).not.toBe(''); expect(f.a.trim(), c).not.toBe('') }
    }
  })
})

describe('UT-11 venue zone map data (FR-12, HO-10)', () => {
  const { zones, landmarks } = event.venueMap
  it('each stage appears exactly once as a numbered zone', () => {
    expect(zones.map((z) => z.stage).sort()).toEqual(Object.keys(event.stages).sort())
    expect(zones.map((z) => z.n)).toEqual(zones.map((_, i) => i + 1))
  })
  it('zones sit inside the 400 x 300 drawing and do not overlap', () => {
    for (const z of zones) {
      expect(z.x).toBeGreaterThanOrEqual(0); expect(z.y).toBeGreaterThanOrEqual(0)
      expect(z.x + z.w).toBeLessThanOrEqual(400); expect(z.y + z.h).toBeLessThanOrEqual(300)
    }
    for (const a of zones) for (const b of zones) {
      if (a === b) continue
      const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
      expect(overlap, `${a.stage} overlaps ${b.stage}`).toBe(false)
    }
  })
  it('landmarks have unique letters and labels in all nine languages', () => {
    expect(new Set(landmarks.map((l) => l.mark)).size).toBe(landmarks.length)
    for (const l of landmarks) expect(langMapComplete(l.label), l.id).toBe(true)
  })
})

describe('UT-12 configured outbound links are safe (FR-6, FR-7, HO-5)', () => {
  it('ticket and form links are either blank (pending) or a specific Eventbrite / Google Form', () => {
    for (const [key, kind] of [['tickets', 'tickets'], ['vendorForm', 'vendorForm'], ['volunteerForm', 'volunteerForm']]) {
      const v = event.links[key]
      if (v) expect(externalLink(v, kind), key).toBe(v)
      else expect(v).toBe('')
    }
  })
  it('contact links are festival mailboxes, not a teammate address (HO-1)', () => {
    expect(event.links.contactEmail).toMatch(/^mailto:[^@]+@midsouthlunar\.org$/)
    expect(event.links.sponsorEmail).toMatch(/^mailto:[^@]+@midsouthlunar\.org$/)
  })
})

describe('UT-13 no secrets in the site source (NFR-6, HO-7)', () => {
  const files = [...walk('src'), ...walk('public'), 'index.html', 'vite.config.js', 'wrangler.jsonc']
  const KEY_PATTERNS = [/AIza[0-9A-Za-z_-]{30,}/, /sk-[A-Za-z0-9]{20,}/, /ghp_[A-Za-z0-9]{30,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/]
  it('no API key, token or private key pattern appears in any shipped file', () => {
    for (const f of files) {
      const text = readFileSync(f, 'utf8')
      for (const re of KEY_PATTERNS) expect(re.test(text), `${f} matches ${re}`).toBe(false)
    }
  })
  it('no VITE_ variable carries a key, so nothing secret can be compiled into the bundle', () => {
    for (const f of files.filter((p) => /\.(jsx?|mjs|html)$/.test(p))) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/VITE_[A-Z_]*(KEY|SECRET|TOKEN)/)
    }
  })
  it('.env files are git-ignored and none is tracked', () => {
    const ignore = readFileSync('.gitignore', 'utf8')
    expect(ignore).toMatch(/^\.env$/m)
    const tracked = execSync('git ls-files', { encoding: 'utf8' }).split('\n')
    expect(tracked.filter((f) => /(^|\/)\.env(\.|$)/.test(f) && !f.endsWith('.env.example'))).toEqual([])
  })
  it('the built bundle, when present, holds no key and no Gemini endpoint', () => {
    if (!existsSync('dist/assets')) return
    for (const f of walk('dist').filter((p) => ['.js', '.html', '.css'].includes(extname(p)))) {
      const text = readFileSync(f, 'utf8')
      for (const re of KEY_PATTERNS) expect(re.test(text), f).toBe(false)
      expect(text, f).not.toContain('generativelanguage.googleapis.com')
    }
  })
})

describe('UT-14 every asset is stored in the repo, nothing hot-linked (HO-8, NFR-6)', () => {
  // The only outside URLs the site may reference are links the visitor clicks
  // and the keyless Google Maps embed. No fonts, images, or scripts from elsewhere.
  const ASSET_REF = /(?:src=|url\(|@import\s+(?:url\()?|<link[^>]+href=|<script[^>]+src=)\s*["']?https?:\/\//i
  it('no source file loads an image, font, stylesheet or script from another site', () => {
    const files = [...walk('src'), 'index.html', 'public/404.html'].filter((p) => /\.(jsx?|css|html)$/.test(p))
    for (const f of files) {
      const text = readFileSync(f, 'utf8')
      expect(ASSET_REF.test(text), `${f} hot-links an asset`).toBe(false)
    }
  })
  it('the only iframe is the free keyless Google Maps embed', () => {
    const visit = readFileSync('src/pages/Visit.jsx', 'utf8')
    expect(visit).toMatch(/https:\/\/www\.google\.com\/maps\?q=.*output=embed/)
    expect(visit).not.toMatch(/maps\/embed\/v1|[?&]key=/)
  })
})

describe('UT-15 GitHub Pages deep links (FR-1, decision 10.3, D-6)', () => {
  const redirect = readFileSync('public/404.html', 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
  const restore = readFileSync('index.html', 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
  const run404 = (href) => {
    const u = new URL(href)
    let target
    const location = { protocol: u.protocol, hostname: u.hostname, port: u.port, pathname: u.pathname, search: u.search, hash: u.hash, replace: (t) => { target = t } }
    new Function('window', 'location', redirect.replace(/window\.location/g, 'location'))({ location }, location)
    return target
  }
  const runIndex = (href) => {
    const u = new URL(href)
    let result = u.pathname + u.search + u.hash
    const window = { location: { search: u.search, pathname: u.pathname, hash: u.hash }, history: { replaceState: (_s, _t, url) => { result = url } } }
    new Function('window', restore)(window)
    return result
  }

  it('github.io: a filtered schedule link survives the 404 round trip', () => {
    const hop = run404('https://alexorr2142-sudo.github.io/midsouthlunar/schedule?day=day2&type=performance')
    expect(hop).toBe('https://alexorr2142-sudo.github.io/midsouthlunar/?/schedule&day=day2~and~type=performance')
    expect(runIndex(hop)).toBe('/midsouthlunar/schedule?day=day2&type=performance')
  })
  it('custom domain: keeps the path at the root and preserves the hash', () => {
    const hop = run404('https://midsouthlunar.org/about#traditions')
    expect(hop).toBe('https://midsouthlunar.org/?/about#traditions')
    expect(runIndex(hop)).toBe('/about#traditions')
  })
  it('an ordinary visit to index.html is left alone', () => {
    expect(runIndex('https://midsouthlunar.org/?now=2027-02-05T15:00:00-06:00')).toBe('/?now=2027-02-05T15:00:00-06:00')
  })
})

describe('UT-16 the site needs no upkeep after the festival (HO-9, FR-3)', () => {
  it('stays in the thank-you state for years after the event', () => {
    for (const iso of ['2027-02-06T21:00:00-06:00', '2027-03-01T00:00:00Z', '2030-01-01T00:00:00Z']) {
      expect(getEventState(event, new Date(iso)).state, iso).toBe('after')
    }
  })
  it('every language has a thank-you message', () => {
    for (const c of LANG_CODES) { expect(dicts[c].countdown.after.trim(), c).not.toBe(''); expect(dicts[c].countdown.afterText.trim(), c).not.toBe('') }
  })
})

describe('UT-18 Yang Yang greets in every language and names all nine (FR-2, FR-13)', async () => {
  const { HELLO, SUGGESTIONS } = await import('../../src/lib/chatStrings.js')
  const NAMES = ['English', '简体中文', '繁體中文', '日本語', '한국어', 'ไทย', 'Tiếng Việt', 'Español', 'हिन्दी']
  it('has a greeting and four starter questions for each site language', () => {
    for (const c of LANG_CODES) { expect(HELLO[c], c).toBeTruthy(); expect(SUGGESTIONS[c], c).toHaveLength(4) }
  })
  it('every greeting lists all nine languages the site supports', () => {
    for (const c of LANG_CODES) for (const n of NAMES) expect(HELLO[c].toLowerCase(), `${c} greeting is missing ${n}`).toContain(n.toLowerCase())
  })
})
