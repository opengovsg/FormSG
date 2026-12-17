import { err, ok, Result } from 'neverthrow'
import * as z from 'zod'

const HostPattern = z
  .string()
  .min(1)
  .transform((pattern) => pattern.trim().toLowerCase())

export const WebhookEgressLaneSchema = z.object({
  name: z.string().regex(/^[a-z0-9-]+$/),
  hosts: z.array(HostPattern).min(1),
  rps: z.number().nonnegative().nullable(),
  maxConcurrent: z.number().int().positive().optional(),
  queueUrl: z.string().url(),
})

export type WebhookEgressLane = z.infer<typeof WebhookEgressLaneSchema>

const WebhookEgressLanesDocument = z.object({
  lanes: z.array(WebhookEgressLaneSchema),
})

export class WebhookEgressLanesParseError extends Error {
  readonly cause: unknown

  constructor(cause: unknown) {
    super('WEBHOOK_EGRESS_LANES could not be parsed')
    this.cause = cause
  }
}

export const parseWebhookEgressLanes = (
  document: string,
): Result<WebhookEgressLane[], WebhookEgressLanesParseError> => {
  if (!document.trim()) return ok([])
  try {
    const parsed = WebhookEgressLanesDocument.parse(JSON.parse(document))
    const names = new Set<string>()
    for (const lane of parsed.lanes) {
      if (names.has(lane.name)) {
        return err(
          new WebhookEgressLanesParseError(
            new Error(`duplicate lane name: ${lane.name}`),
          ),
        )
      }
      names.add(lane.name)
    }
    return ok(parsed.lanes)
  } catch (error) {
    return err(new WebhookEgressLanesParseError(error))
  }
}

export const hostMatchesPattern = (
  hostname: string,
  pattern: string,
): boolean => {
  if (pattern === '*') return true
  if (pattern.startsWith('*.')) {
    const suffix = pattern.slice(1)
    return hostname.endsWith(suffix) && hostname.length > suffix.length
  }
  return hostname === pattern
}

export const hostnameOf = (webhookUrl: string): string | undefined => {
  try {
    return new URL(webhookUrl).hostname.toLowerCase()
  } catch {
    return undefined
  }
}

export const resolveLane = (
  lanes: readonly WebhookEgressLane[],
  webhookUrl: string,
): WebhookEgressLane | undefined => {
  const hostname = hostnameOf(webhookUrl)
  if (!hostname) return undefined
  return lanes.find((lane) =>
    lane.hosts.some((pattern) => hostMatchesPattern(hostname, pattern)),
  )
}

export const defaultMaxConcurrent = (lane: WebhookEgressLane): number =>
  lane.maxConcurrent ?? (lane.rps ? Math.max(1, Math.ceil(lane.rps * 2)) : 200)
