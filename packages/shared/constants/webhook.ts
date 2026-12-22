export const PLUMBER_WEBHOOK_URL_REGEX =
  /^https:\/\/(?:(?:staging|uat)\.)?plumber\.gov\.sg\/webhooks\//

/** Send back is open for Plumber and for forms with no webhook. */
export const isSendBackBlockedByWebhook = (url?: string): boolean =>
  !!url && !PLUMBER_WEBHOOK_URL_REGEX.test(url)

// Their running integrations break if an attachment field starts taking
// several files. A webhook host matches the domain or any subdomain of it.
const MULTIPLE_ATTACHMENTS_BLOCKED_PLATFORMS = [
  ['Plumber', 'plumber.gov.sg'],
  ['GatherSG', 'gather.gov.sg'],
  ['Opus', 'opus.gov.sg'],
  ['DocCentral', 'doccentral.e01.app.gov.sg'],
  ['CrowdTask', 'crowdtask.gov.sg'],
  ['GovRewards', 'rewards.gov.sg'],
] as const

/** Names the platform a webhook URL points to, if it blocks multiple attachments. */
export const getMultipleAttachmentsBlockedPlatform = (
  url?: string,
): string | undefined => {
  let host: string
  try {
    host = new URL(url ?? '').hostname
  } catch {
    return undefined
  }
  return MULTIPLE_ATTACHMENTS_BLOCKED_PLATFORMS.find(
    ([, domain]) => host === domain || host.endsWith(`.${domain}`),
  )?.[0]
}
