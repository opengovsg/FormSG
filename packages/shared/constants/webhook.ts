export const PLUMBER_WEBHOOK_URL_REGEX =
  /^https:\/\/(?:(?:staging|uat)\.)?plumber\.gov\.sg\/webhooks\//

/** Send back is open for Plumber and for forms with no webhook. */
export const isSendBackBlockedByWebhook = (url?: string): boolean =>
  !!url && !PLUMBER_WEBHOOK_URL_REGEX.test(url)
