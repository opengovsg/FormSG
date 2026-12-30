import { screen, waitFor } from '@testing-library/react'

import { render } from '~/test-utils'

import { BrandLogo } from './BrandLogo'

vi.mock('../useBrandRefresh', () => ({ useBrandRefresh: () => true }))

it.each(['white', 'navy', 'colour'] as const)(
  'renders the %s wordmark',
  async (tone) => {
    render(
      <BrandLogo
        variant="wordmark"
        width="9rem"
        tone={tone}
        aria-label="FormSG"
      />,
    )
    const logo = screen.getByRole('img', { name: 'FormSG' })
    const shapes = await waitFor(() => {
      // The fill is applied to individual SVG shapes, which have no accessible roles.
      // eslint-disable-next-line testing-library/no-node-access
      const elements = logo.querySelectorAll('svg path, svg rect')
      expect(elements.length).toBeGreaterThan(0)
      return elements
    })
    const fills = new Set(
      Array.from(
        shapes,
        (shape) => getComputedStyle(shape).fill || shape.getAttribute('fill'),
      ),
    )
    if (tone === 'colour') {
      expect(fills).toContain('#2F60CE')
      expect(fills).toContain('#05E3AB')
    } else {
      expect([...fills]).toEqual([
        tone === 'white' ? 'var(--chakra-colors-white)' : '#344361',
      ])
    }
  },
)
