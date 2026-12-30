import { useTranslation } from 'react-i18next'
import { chakra, Divider, Flex, Link, Stack, Wrap } from '@chakra-ui/react'

import BrandHortSvg from '~assets/svgs/brand/brand-hort-colour.svg?react'
import BrandHortLightMonoSvg from '~assets/svgs/brand/brand-hort-lightmono.svg?react'

import { BrandLogo } from '~features/brand/logos/BrandLogo'

import { FooterContainerProps, FooterVariantProps } from './common/types'

const BrandHortLogo = chakra(BrandHortSvg)
const BrandHortLightMonoLogo = chakra(BrandHortLightMonoSvg)

interface CompactedFooterProps extends FooterVariantProps {
  compactMonochromeLogos?: boolean
  compactLogos?: React.ReactNode
}

/** Desktop only compact footer variant */
export const CompactFooter = ({
  footerIconLink,
  textColorScheme,
  footerLinks,
  compactMonochromeLogos,
  compactLogos,
  appLink,
  containerProps,
}: CompactedFooterProps): JSX.Element => {
  const { t } = useTranslation()
  return (
    <CompactFooter.Container {...containerProps}>
      {compactLogos ?? (
        <Stack direction="row" h="2.25rem" align="center" spacing="2rem">
          <Link
            colorScheme={compactMonochromeLogos ? 'white' : textColorScheme}
            isExternal
            aria-label={t('features.app.publicHeader.logoTitle')}
            href={appLink}
          >
            <BrandLogo
              variant="wordmark"
              width="6.22rem"
              tone={compactMonochromeLogos ? 'white' : 'colour'}
              legacy={
                compactMonochromeLogos ? (
                  <BrandHortLightMonoLogo h="1rem" aria-hidden />
                ) : (
                  <BrandHortLogo h="1rem" aria-hidden />
                )
              }
            />
          </Link>
          <Divider
            orientation="vertical"
            color={compactMonochromeLogos ? 'neutral.300' : undefined}
          />
          <Link
            isExternal
            title={footerIconLink.label}
            colorScheme={compactMonochromeLogos ? 'white' : textColorScheme}
            href={footerIconLink.href}
          >
            <footerIconLink.Icon
              fill={compactMonochromeLogos ? 'white' : undefined}
              height="1.5rem"
            />
          </Link>
        </Stack>
      )}
      <Wrap
        flex={1}
        shouldWrapChildren
        textStyle="body-2"
        spacing="1.5rem"
        justify="flex-end"
      >
        {footerLinks?.map(({ label, href }, index) => (
          <Link
            isExternal
            m="-0.25rem"
            key={index}
            variant="standalone"
            w="fit-content"
            href={href}
          >
            {label}
          </Link>
        ))}
      </Wrap>
    </CompactFooter.Container>
  )
}

CompactFooter.Container = ({
  children,
  ...props
}: FooterContainerProps): JSX.Element => {
  return (
    <Flex
      align="center"
      width="100%"
      justify="space-between"
      flexDir="row"
      as="footer"
      {...props}
    >
      {children}
    </Flex>
  )
}
