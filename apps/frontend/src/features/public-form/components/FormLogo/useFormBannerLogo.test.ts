import { renderHook } from '@testing-library/react'

import { FormLogoState } from 'formsg-shared/types/form/form_logo'

import original from '~assets/svgs/brand/brand-hort-colour.svg'

import refreshed from '~features/brand/logos/formsg.svg'
import { useBrandRefresh } from '~features/brand/useBrandRefresh'

import { useFormBannerLogo } from './useFormBannerLogo'

vi.mock('~features/brand/useBrandRefresh', () => ({ useBrandRefresh: vi.fn() }))

const sourceFor = (
  props: Omit<Parameters<typeof useFormBannerLogo>[0], 'colorTheme'>,
) =>
  renderHook(() =>
    useFormBannerLogo({
      colorTheme: undefined,
      showDefaultLogoIfNoLogo: true,
      ...props,
    }),
  ).result.current.logoImgSrc

describe.each([false, true])('form banner with brand refresh %s', (enabled) => {
  beforeEach(() => {
    vi.mocked(useBrandRefresh).mockReturnValue(enabled)
  })

  it('only falls back to FormSG when explicitly requested for a form with no logo', () => {
    const logo = { state: FormLogoState.None } as const
    expect(sourceFor({ logo })).toBe(enabled ? refreshed : original)
    expect(sourceFor({ logo, showDefaultLogoIfNoLogo: false })).toBeUndefined()
    expect(sourceFor({})).toBeUndefined()
  })

  it('leaves the agency logo alone even if unavailable', () => {
    const logo = { state: FormLogoState.Default } as const
    const agency = {
      logo: '/agency.svg',
      fullName: 'Example',
      shortName: 'EX',
      emailDomain: [],
    }
    expect(sourceFor({ logo, agency })).toBe(agency.logo)
    expect(sourceFor({ logo })).toBeUndefined()
  })

  it('leaves the uploaded logo alone even if unavailable', () => {
    const logo = {
      state: FormLogoState.Custom,
      fileId: 'logo.svg',
      fileName: 'logo.svg',
      fileSizeInBytes: 80,
    } as const
    expect(sourceFor({ logo, logoBucketUrl: '/uploads' })).toBe(
      '/uploads/logo.svg',
    )
    expect(sourceFor({ logo })).toBeUndefined()
  })
})
