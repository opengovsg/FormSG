import { lazy, Suspense, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link as ReactLink } from 'react-router'
import { Box, chakra, Flex, GridItem, GridProps, Text } from '@chakra-ui/react'
import { useFeatureValue } from '@growthbook/growthbook-react'

import { AppFooter } from '~/app/AppFooter'

import { FCC } from '~typings/react'

import BrandLogoSvg from '~assets/svgs/brand/brand-hort-colour.svg?react'
import { LANDING_ROUTE } from '~constants/routes'
import { useIsMobile } from '~hooks/useIsMobile'
import { getBannerProps } from '~utils/getBannerProps'
import { Banner } from '~components/Banner'
import Link from '~components/Link'
import { AppGrid } from '~templates/AppGrid'

import { useEnv } from '~features/env/queries'

import { LoginImageSvgr } from './components/LoginImageSvgr'

const LoginIllustration = lazy<() => JSX.Element | null>(() =>
  import('./LoginIllustration').catch(() => ({ default: () => null })),
)
const Wordmark = lazy(() =>
  import('~features/brand/logos/formsg.svg?react').catch(() => ({
    default: BrandLogoSvg,
  })),
)

export type LoginOtpData = {
  email: string
}

export const BrandLogo = chakra(BrandLogoSvg, {
  baseStyle: {
    h: { base: '1.5rem', lg: '2rem' },
  },
})

// Component for the split blue/white background.
export const BackgroundBox: FCC<{ refreshed?: boolean }> = ({
  children,
  refreshed,
}) => (
  <Flex
    flex={1}
    overflow={{ lg: 'auto' }}
    flexDir="column"
    h="inherit"
    bgGradient={
      refreshed
        ? {
            md: 'linear(to-b, #e6edfb 20.5rem, white 0)',
            lg: 'linear(to-r, #e6edfb calc(41.6667% - 4px), white 0)',
          }
        : {
            md: 'linear(to-b, primary.500 20.5rem, white 0)',
            lg: 'linear(to-r, primary.500 calc(41.6667% - 4px), white 0)',
          }
    }
    children={children}
  />
)

// Component that controls the various grid areas according to responsive breakpoints.
export const BaseGridLayout = (props: GridProps) => (
  <AppGrid templateRows={{ md: 'auto 1fr auto', lg: '1fr auto' }} {...props} />
)

// Grid area styling for the login form.
export const LoginGridArea: FCC = ({ children }) => (
  <GridItem
    gridColumn={{ base: '1 / 5', md: '2 / 12', lg: '7 / 12' }}
    py="4rem"
    display="flex"
    alignItems={{ base: 'initial', lg: 'center' }}
    justifyContent="center"
    children={children}
  />
)

// Grid area styling for the footer.
export const FooterGridArea: FCC<{ refreshed?: boolean }> = ({
  children,
  refreshed,
}) => (
  <GridItem
    alignSelf="end"
    gridColumn={{
      base: '1 / 5',
      md: '2 / 12',
      lg: refreshed ? '1 / 13' : '2 / 12',
    }}
    mx={refreshed ? { lg: '-2rem' } : undefined}
    pb={{ base: 0, lg: '2.5rem' }}
    bg={{ base: 'primary.100', lg: 'transparent' }}
    children={children}
  />
)

// Grid area styling for the left sidebar that only displays on tablet and desktop breakpoints.
export const NonMobileSidebarGridArea: FCC<{ refreshed?: boolean }> = ({
  children,
  refreshed,
}) => (
  <GridItem
    display={{ base: 'none', md: 'flex' }}
    gridColumn={{ md: '1 / 13', lg: refreshed ? '1 / 6' : '2 / 6' }}
    ml={refreshed ? { lg: '-2rem' } : undefined}
    // colSpan={{ md: 12, lg: 5 }}
    // pl={{ base: '1.5rem', lg: '8%' }}
    h={{ md: '20.5rem', lg: 'auto' }}
    pt={{ base: '1.5rem', md: '2.5rem', lg: '3rem' }}
    pb={{ lg: '3rem' }}
    flexDir="column"
    alignItems={{ base: 'center', lg: 'flex-end' }}
    justifyContent="center"
    children={children}
  />
)

export const LoginPageTemplate: FCC<{ refreshed?: boolean }> = ({
  children,
  refreshed,
}) => {
  const mobile = useIsMobile()
  const { data: { siteBannerContent, isLoginBanner } = {} } = useEnv()

  const siteBannerContentGB = useFeatureValue('site-banner-content', '')
  const isLoginBannerGB = useFeatureValue('is-login-banner', '')

  const { t } = useTranslation()

  const bannerContent = useMemo(
    // Use || instead of ?? so that we fall through even if previous banners are empty string.
    () => siteBannerContent || isLoginBanner,
    [siteBannerContent, isLoginBanner],
  )

  const bannerContentGB = useMemo(
    () => siteBannerContentGB || isLoginBannerGB,
    [siteBannerContentGB, isLoginBannerGB],
  )

  const bannerProps = useMemo(
    () => getBannerProps(bannerContent || bannerContentGB),
    [bannerContent, bannerContentGB],
  )

  const bannerColorIntensity = 600
  const bannerColor = `primary.${bannerColorIntensity}` // So banner colors are different from the blue background (left of login screen).

  return (
    <BackgroundBox refreshed={refreshed}>
      {bannerProps ? (
        <Banner
          useMarkdown
          variant={bannerProps.variant}
          bannerColor={bannerColor}
        >
          {bannerProps.msg}
        </Banner>
      ) : null}
      <BaseGridLayout flex={1}>
        <NonMobileSidebarGridArea refreshed={refreshed}>
          {refreshed ? (
            !mobile && (
              <Suspense fallback={null}>
                <LoginIllustration />
              </Suspense>
            )
          ) : (
            <LoginImageSvgr maxW="100%" aria-hidden />
          )}
        </NonMobileSidebarGridArea>
        <LoginGridArea>
          <Box minH={{ base: 'auto', lg: '17.25rem' }} w="100%">
            <Flex mb={{ base: '2.5rem', lg: 0 }} flexDir="column">
              <Text
                display={{ base: 'none', lg: 'initial' }}
                textStyle="display-2"
                color="secondary.500"
                mb="2.5rem"
              >
                {t('features.login.LoginPage.slogan')}
              </Text>
              <Box display={{ base: 'initial', lg: 'none' }}>
                <Link
                  as={ReactLink}
                  to={LANDING_ROUTE}
                  mb={{ base: '0.75rem', lg: '1.5rem' }}
                >
                  {refreshed ? (
                    <Suspense fallback="FormSG">
                      <Wordmark
                        aria-label="FormSG"
                        role="img"
                        style={{ width: '8.3rem', height: '1.5rem' }}
                      />
                    </Suspense>
                  ) : (
                    <BrandLogo title="FormSG logo" />
                  )}
                </Link>
                <Text textStyle="h4" color="secondary.500">
                  {t('features.login.LoginPage.slogan')}
                </Text>
              </Box>
            </Flex>
            {children}
          </Box>
        </LoginGridArea>
      </BaseGridLayout>
      <BaseGridLayout bg={{ base: 'primary.100', lg: 'transparent' }}>
        <FooterGridArea refreshed={refreshed}>
          <AppFooter
            compactMonochromeLogos={!refreshed}
            compactLogo={
              refreshed ? (
                <Suspense fallback="FormSG">
                  <Wordmark
                    role="img"
                    aria-label="FormSG"
                    style={{ height: '1.125rem', width: '6.22rem' }}
                  />
                </Suspense>
              ) : undefined
            }
            variant="compact"
            containerProps={{
              px: 0,
              bg: 'transparent',
              sx: refreshed
                ? {
                    '& [data-footer-marks]': {
                      '--footer-mark-gap': '1.5rem',
                      width: 'calc(41.6667% - 4px)',
                      justifyContent: 'center',
                      '& svg :is(path,rect)': { fill: '#344361' },
                      '& .chakra-divider': {
                        height: '1.5rem',
                        borderColor: '#344361',
                      },
                    },
                    '& [data-footer-links]': {
                      marginRight: 'calc(8.3333% + 1.75rem)',
                    },
                  }
                : undefined,
            }}
          />
        </FooterGridArea>
      </BaseGridLayout>
    </BackgroundBox>
  )
}
