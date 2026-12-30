import { fireEvent, renderHook, screen, waitFor } from '@testing-library/react'

import { FormLogoState } from 'formsg-shared/types/form/form_logo'

import { render } from '~/test-utils'

import { FormBannerLogo } from './FormBannerLogo'
import { useFormBannerLogo } from './useFormBannerLogo'

vi.mock('~features/brand/useBrandRefresh', () => ({
  useBrandRefresh: () => true,
}))

afterEach(() => vi.unstubAllGlobals())

it.each([FormLogoState.Default, FormLogoState.Custom, FormLogoState.None])(
  'preserves the correct fallback when the %s logo fails to load',
  async (state) => {
    const { result } = renderHook(() =>
      useFormBannerLogo({
        colorTheme: undefined,
        logo:
          state === FormLogoState.Custom
            ? {
                state,
                fileId: 'logo.svg',
                fileName: 'logo.svg',
                fileSizeInBytes: 80,
              }
            : { state },
        agency: {
          logo: '/agency.svg',
          fullName: 'Example',
          shortName: 'EX',
          emailDomain: [],
        },
        logoBucketUrl: '/uploads',
        showDefaultLogoIfNoLogo: true,
      }),
    )

    // Chakra preloads the image before adding it to the document.
    const images: HTMLImageElement[] = []
    vi.stubGlobal(
      'Image',
      class extends window.Image {
        constructor() {
          super()
          images.push(this)
        }
      },
    )
    render(
      <FormBannerLogo
        {...result.current}
        isLoading={false}
        onLogout={undefined}
      />,
    )
    await waitFor(() => expect(images.length).toBeGreaterThan(0))
    images.forEach((image) => fireEvent.error(image))

    if (state === FormLogoState.None) {
      expect(await screen.findByText('FormSG')).toBeVisible()
    } else {
      expect(await screen.findByText('Image not found')).toBeVisible()
      expect(screen.queryByText('FormSG')).not.toBeInTheDocument()
    }
  },
)
