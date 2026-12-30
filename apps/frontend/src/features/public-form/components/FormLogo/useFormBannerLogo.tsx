import { useMemo } from 'react'

import { AgencyBase, FormColorTheme } from 'formsg-shared/types'
import { FormLogo, FormLogoState } from 'formsg-shared/types/form/form_logo'

import refreshedLogo from '~features/brand/logos/formsg.svg'
import { useLogoSource } from '~features/brand/logos/useLogoSource'

import defaultFormLogo from '../../../../assets/svgs/brand/brand-hort-colour.svg'

interface UseFormBannerLogoInputs {
  colorTheme: FormColorTheme | undefined
  logoBucketUrl?: string
  logo?: FormLogo
  agency?: AgencyBase
  showDefaultLogoIfNoLogo?: boolean
}

export const useFormBannerLogo = ({
  colorTheme = FormColorTheme.Blue,
  logoBucketUrl,
  logo,
  agency,
  showDefaultLogoIfNoLogo,
}: UseFormBannerLogoInputs) => {
  const formsgLogo = useLogoSource(defaultFormLogo, refreshedLogo)
  const logoImgSrc = useMemo(() => {
    if (!logo) return

    switch (logo.state) {
      case FormLogoState.None:
        return showDefaultLogoIfNoLogo ? formsgLogo : undefined
      case FormLogoState.Default:
        return agency?.logo
      case FormLogoState.Custom:
        return logoBucketUrl ? `${logoBucketUrl}/${logo.fileId}` : undefined
    }
  }, [formsgLogo, agency?.logo, logo, logoBucketUrl, showDefaultLogoIfNoLogo])

  const logoImgAlt = useMemo(() => {
    if (!logo) return

    switch (logo.state) {
      case FormLogoState.None:
        return showDefaultLogoIfNoLogo ? 'FormSG' : undefined
      case FormLogoState.Default:
        return agency ? `Logo for ${agency.fullName}` : undefined
      case FormLogoState.Custom:
        return 'Custom form logo'
    }
  }, [agency, logo, showDefaultLogoIfNoLogo])

  return {
    isRefreshedLogo:
      logo?.state === FormLogoState.None && logoImgSrc === refreshedLogo,
    hasLogo: !!logoImgSrc,
    logoImgSrc,
    logoImgAlt,
    colorTheme,
  }
}
