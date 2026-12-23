export const PLUMBER_WEBHOOK_URL_REGEX =
  /^https:\/\/(?:(?:staging|uat)\.)?plumber\.gov\.sg\/webhooks\//

/** Send back is open for Plumber and for forms with no webhook. */
export const isSendBackBlockedByWebhook = (url?: string): boolean =>
  !!url && !PLUMBER_WEBHOOK_URL_REGEX.test(url)

/** Names the platform a webhook URL points to, if it blocks multiple attachments. */
export const getMultipleAttachmentsBlockedPlatform = (
  platformsByDomain: Record<string, string>,
  url?: string,
): string | undefined => {
  let host: string
  try {
    host = new URL(url ?? '').hostname
  } catch {
    return undefined
  }
  return Object.entries(platformsByDomain).find(
    ([domain]) => host === domain || host.endsWith(`.${domain}`),
  )?.[1]
}
