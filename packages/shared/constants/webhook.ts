export const PLUMBER_WEBHOOK_URL_REGEX =
  /^https:\/\/(?:(?:staging|uat)\.)?plumber\.gov\.sg\/webhooks\//

/** Used until the GrowthBook flag is created. */
export const DEFAULT_SEND_BACK_ALLOWED_PLATFORMS: Record<string, string> = {
  'plumber.gov.sg': 'Plumber',
}

/** Names the listed platform a webhook URL points to, by domain or subdomain. "*" lists every webhook. */
export const getWebhookPlatform = (
  platformsByDomain: Record<string, string>,
  url?: string,
): string | undefined => {
  let host: string
  try {
    host = new URL(url ?? '').hostname
  } catch {
    return undefined
  }
  const listed = Object.entries(platformsByDomain).find(
    ([domain]) => host === domain || host.endsWith(`.${domain}`),
  )
  return listed?.[1] ?? platformsByDomain['*']
}

export const isSendBackBlockedByWebhook = (
  allowedPlatforms: Record<string, string>,
  url?: string,
): boolean => !!url && !getWebhookPlatform(allowedPlatforms, url)
