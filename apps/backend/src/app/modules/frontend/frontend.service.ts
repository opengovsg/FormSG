import { GrowthBook } from '@growthbook/growthbook'
import { featureFlags } from 'formsg-shared/constants/feature-flags'
import { ClientEnvVars, FrontendRuntimeEnv } from 'formsg-shared/types/core'
import { readFileSync } from 'fs'
import path from 'path'

import config from '../../config/config'
import { captchaConfig } from '../../config/features/captcha.config'
import { goGovConfig } from '../../config/features/gogov.config'
import {
  growthbookConfig,
  GrowthbookFeature,
} from '../../config/features/growthbook.config'
import { paymentConfig } from '../../config/features/payment.config'
import { spcpMyInfoConfig } from '../../config/features/spcp-myinfo.config'
import { turnstileConfig } from '../../config/features/turnstile.config'
import { uenConfig } from '../../config/features/uen.config'

const readAppVersion = (): string => {
  try {
    const { version } = JSON.parse(
      readFileSync(path.resolve('package.json'), { encoding: 'utf8' }),
    ) as { version?: string }
    return version ?? ''
  } catch {
    return ''
  }
}
export const appVersion = readAppVersion()

const isBrandRefreshEnabled = (growthbook?: GrowthBook): boolean => {
  try {
    return (
      growthbook?.getFeatureValue<boolean>(featureFlags.brandRefresh, false) ===
      true
    )
  } catch {
    return false
  }
}

export const getFrontendRuntimeEnv = (
  growthbook?: GrowthBook,
): FrontendRuntimeEnv => ({
  brandRefresh: isBrandRefreshEnabled(growthbook),
  appUrl: config.app.appUrl,
  apiBaseUrl: '/api/v3',
  gaTrackingId: process.env.GA_TRACKING_ID ?? '',
  formsgSdkMode: config.formsgSdkMode,
  ddRumEnv: process.env.DD_ENV ?? '',
  ddSampleRate: 5,
  ddSampleRateAdmin:
    growthbook?.getFeatureValue<number>(
      GrowthbookFeature.DD_SAMPLE_RATE_ADMIN,
      0,
    ) ?? 0,
  ddSampleRatePublic:
    growthbook?.getFeatureValue<number>(
      GrowthbookFeature.DD_SAMPLE_RATE_PUBLIC,
      0,
    ) ?? 0,
})

const serializeForInlineScript = (value: FrontendRuntimeEnv): string =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')

// Built per-request because growthbook flag values can vary; the inline script
// is allowed by CSP via the request-scoped nonce (see CSP_CORE_DIRECTIVES).
export const injectFrontendEnv = ({
  html,
  growthbook,
  nonce,
}: {
  html: string
  growthbook?: GrowthBook
  nonce: string
}): string => {
  const env = getFrontendRuntimeEnv(growthbook)
  // Vite emits relative paths in production. Select icons and share images in the initial HTML.
  const page = env.brandRefresh
    ? html
        .replace(/\/static\/images\/__OG_IMAGE__/g, '/brand/__OG_IMAGE__')
        .replace(
          /href="\.?\/(favicon\.svg|favicon-32x32\.png|favicon-16x16\.png|apple-touch-icon\.png|manifest\.json)"/g,
          'href="/brand/$1"',
        )
    : html
  return page.replace(
    '<!-- __ENV_INJECTION__ -->',
    `<script nonce="${nonce}">window.__ENV__=${serializeForInlineScript(
      env,
    )}</script>`,
  )
}

export const getClientEnvVars = (): ClientEnvVars => {
  return {
    appVersion,
    isGeneralMaintenance: config.isGeneralMaintenance,
    isLoginBanner: config.isLoginBanner,
    siteBannerContent: config.siteBannerContent,
    adminBannerContent: config.adminBannerContent,
    logoBucketUrl: config.aws.logoBucketUrl, // S3 bucket
    formsgSdkMode: config.formsgSdkMode,
    captchaPublicKey: captchaConfig.captchaPublicKey, // Recaptcha
    turnstileSiteKey: turnstileConfig.turnstileSiteKey,
    isSPMaintenance: spcpMyInfoConfig.isSPMaintenance, // Singpass maintenance message
    isCPMaintenance: spcpMyInfoConfig.isCPMaintenance, // Corppass maintenance message
    myInfoBannerContent: spcpMyInfoConfig.myInfoBannerContent, // MyInfo maintenance message
    spcpCookieDomain: spcpMyInfoConfig.spcpCookieDomain, // Cookie domain used for removing spcp cookies
    stripePublishableKey: paymentConfig.stripePublishableKey,
    maxPaymentAmountCents: paymentConfig.maxPaymentAmountCents,
    minPaymentAmountCents: paymentConfig.minPaymentAmountCents,

    // TODO (#5826): Toggle to use fetch for submissions instead of axios. Remove once network error is resolved
    useFetchForSubmissions: config.reactMigration.useFetchForSubmissions,

    secretEnv: config.secretEnv, // Used for conditional rendering of payment copy

    goGovBaseUrl: goGovConfig.goGovBaseUrl, // Used for GoGov integration

    // Used for admin feedback in frontend
    adminFeedbackFieldThreshold: config.adminFeedbackFieldThreshold,
    adminFeedbackDisplayFrequency: config.adminFeedbackDisplayFrequency,

    growthbookClientKey: growthbookConfig.growthbookClientKey,
    growthbookApiHost: growthbookConfig.growthbookApiHost,

    uenHiddenEntityTypes: uenConfig.hiddenEntityTypes,
  }
}
