import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import { LanguageProvider } from '../../src/i18n/LanguageContext.jsx'
import VenueMap from '../../src/components/VenueMap.jsx'
import event from '../../src/data/event.json'

const renderMap = () => render(<LanguageProvider><MemoryRouter><VenueMap /></MemoryRouter></LanguageProvider>)

// Test case UT-17 (FR-12, NFR-3): the zone map is labelled for screen readers,
// lists every zone with a link to that zone's schedule, and follows the language.
describe('UT-17 venue zone map component (FR-12, NFR-3)', () => {
  beforeEach(() => { cleanup(); window.localStorage.clear() })

  it('renders an accessible drawing and one schedule link per zone', () => {
    renderMap()
    const svg = screen.getByRole('img', { name: 'Festival layout' })
    expect(svg).toBeInTheDocument()
    expect(svg.querySelector('desc').textContent).toContain('1 Main Stage')
    expect(screen.getAllByTestId('zone-item')).toHaveLength(event.venueMap.zones.length)
    for (const z of event.venueMap.zones) {
      expect(screen.getByTestId(`zone-link-${z.stage}`)).toHaveAttribute('href', `/schedule?stage=${z.stage}`)
    }
    expect(screen.getByText('Main entrance')).toBeInTheDocument()
  })

  it('shows zone and landmark names in the selected language', async () => {
    window.localStorage.setItem('msl-lang', 'zh')
    renderMap()
    await waitFor(() => expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('场地分区图'))
    expect(screen.getByText('主舞台')).toBeInTheDocument()
    expect(screen.getByText('主入口')).toBeInTheDocument()
  })
})
