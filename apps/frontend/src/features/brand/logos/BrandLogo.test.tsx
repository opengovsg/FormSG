import { screen } from '@testing-library/react'

import { render } from '~/test-utils'

import { useBrandRefresh } from '../useBrandRefresh'

import { BrandLogo } from './BrandLogo'

vi.mock('../useBrandRefresh', () => ({ useBrandRefresh: vi.fn() }))
vi.mock('./formsg.svg?react', () => {
  throw new Error('Artwork unavailable')
})

it('keeps the original artwork when the refresh is disabled', () => {
  vi.mocked(useBrandRefresh).mockReturnValue(false)
  render(
    <BrandLogo width="9rem" variant="wordmark" legacy={<span>FORM</span>} />,
  )
  expect(screen.getByText('FORM')).toBeVisible()
})

it('names the link once and preserves its text fallback if the wordmark fails', async () => {
  vi.mocked(useBrandRefresh).mockReturnValue(true)
  render(
    <a href="/" aria-label="FormSG home">
      <BrandLogo width="9rem" variant="wordmark" legacy={<span>FORM</span>} />
    </a>,
  )
  expect(await screen.findByText('FormSG')).toBeVisible()
  expect(screen.getByRole('link', { name: 'FormSG home' })).toHaveAttribute(
    'href',
    '/',
  )
  expect(screen.queryByRole('img')).not.toBeInTheDocument()
  expect(screen.queryByText('FORM')).not.toBeInTheDocument()
})

it('gives a standalone mark an accessible name', () => {
  vi.mocked(useBrandRefresh).mockReturnValue(true)
  render(<BrandLogo width="2rem" variant="mark" aria-label="FormSG" />)
  expect(screen.getByRole('img', { name: 'FormSG' })).toBeVisible()
})
