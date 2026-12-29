import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { BxsHelpCircle } from '~assets/icons/BxsHelpCircle'
import { FORM_GUIDE } from '~constants/links'
import { LOGIN_ROUTE } from '~constants/routes'
import Button from '~components/Button'
import { PublicHeader, PublicHeaderProps } from '~templates/PublicHeader'

export const AppPublicHeader = ({
  bg,
  guideLabel,
  ...overrides
}: Pick<
  PublicHeaderProps,
  'bg' | 'logo' | 'homeHref' | 'containerProps' | 'wrapActions'
> & {
  guideLabel?: string
}): JSX.Element => {
  const { t } = useTranslation()

  const publicHeaderLinks = [
    {
      label: guideLabel ?? t('features.app.publicHeaderLinkLabel.formGuide'),
      href: FORM_GUIDE,
      showOnMobile: true,
      MobileIcon: BxsHelpCircle,
    },
  ]

  return (
    <PublicHeader
      {...overrides}
      publicHeaderLinks={publicHeaderLinks}
      ctaElement={
        <Button
          variant={bg ? 'inverseOutline' : 'solid'}
          basecolorintensity={500}
          colorScheme="primary"
          as={Link}
          to={LOGIN_ROUTE}
        >
          {t('features.app.ctaButton.login')}
        </Button>
      }
      bg={bg}
    />
  )
}
