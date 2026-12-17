import {
  defaultMaxConcurrent,
  hostMatchesPattern,
  parseWebhookEgressLanes,
  resolveLane,
  WebhookEgressLane,
  WebhookEgressLanesParseError,
} from '../webhook-egress-lanes'

const QUEUE = 'https://sqs.ap-southeast-1.amazonaws.com/123456789012/q'

const lane = (overrides: Partial<WebhookEgressLane>): WebhookEgressLane => ({
  name: 'lane',
  hosts: ['*'],
  rps: null,
  queueUrl: QUEUE,
  ...overrides,
})

describe('webhook-egress-lanes', () => {
  describe('parseWebhookEgressLanes', () => {
    it('returns no lanes for an empty document', () => {
      expect(parseWebhookEgressLanes('')._unsafeUnwrap()).toEqual([])
      expect(parseWebhookEgressLanes('   ')._unsafeUnwrap()).toEqual([])
    })

    it('parses lanes and lower-cases host patterns', () => {
      const result = parseWebhookEgressLanes(
        JSON.stringify({
          lanes: [
            {
              name: 'plumber',
              hosts: ['Plumber.gov.sg', '*.PLUMBER.gov.sg'],
              rps: 200,
              queueUrl: QUEUE,
            },
            { name: 'default', hosts: ['*'], rps: null, queueUrl: QUEUE },
          ],
        }),
      )

      expect(result._unsafeUnwrap()).toEqual([
        {
          name: 'plumber',
          hosts: ['plumber.gov.sg', '*.plumber.gov.sg'],
          rps: 200,
          queueUrl: QUEUE,
        },
        { name: 'default', hosts: ['*'], rps: null, queueUrl: QUEUE },
      ])
    })

    it('rejects invalid JSON, bad shapes and duplicate names', () => {
      expect(parseWebhookEgressLanes('{')._unsafeUnwrapErr()).toBeInstanceOf(
        WebhookEgressLanesParseError,
      )
      expect(
        parseWebhookEgressLanes(
          JSON.stringify({ lanes: [{ name: 'x', hosts: [], rps: 1 }] }),
        )._unsafeUnwrapErr(),
      ).toBeInstanceOf(WebhookEgressLanesParseError)
      expect(
        parseWebhookEgressLanes(
          JSON.stringify({
            lanes: [
              { name: 'a', hosts: ['*'], rps: null, queueUrl: QUEUE },
              { name: 'a', hosts: ['*'], rps: null, queueUrl: QUEUE },
            ],
          }),
        )._unsafeUnwrapErr(),
      ).toBeInstanceOf(WebhookEgressLanesParseError)
    })
  })

  describe('hostMatchesPattern', () => {
    it('matches exact hosts only for plain patterns', () => {
      expect(hostMatchesPattern('plumber.gov.sg', 'plumber.gov.sg')).toBe(true)
      expect(hostMatchesPattern('uat.plumber.gov.sg', 'plumber.gov.sg')).toBe(
        false,
      )
    })

    it('matches subdomains but not the bare domain for wildcard patterns', () => {
      expect(hostMatchesPattern('uat.plumber.gov.sg', '*.plumber.gov.sg')).toBe(
        true,
      )
      expect(hostMatchesPattern('a.b.gov.sg', '*.gov.sg')).toBe(true)
      expect(hostMatchesPattern('gov.sg', '*.gov.sg')).toBe(false)
      expect(hostMatchesPattern('notgov.sg', '*.gov.sg')).toBe(false)
    })

    it('matches everything for the catch-all', () => {
      expect(hostMatchesPattern('anything.example', '*')).toBe(true)
    })
  })

  describe('resolveLane', () => {
    const lanes = [
      lane({ name: 'plumber', hosts: ['plumber.gov.sg'], rps: 200 }),
      lane({ name: 'gov', hosts: ['*.gov.sg'] }),
      lane({ name: 'default', hosts: ['*'] }),
    ]

    it('returns the first lane whose pattern matches, in list order', () => {
      expect(
        resolveLane(lanes, 'https://plumber.gov.sg/webhooks/abc')?.name,
      ).toBe('plumber')
      expect(resolveLane(lanes, 'https://staging.plumber.gov.sg/x')?.name).toBe(
        'gov',
      )
      expect(resolveLane(lanes, 'https://example.com/hook')?.name).toBe(
        'default',
      )
    })

    it('ignores case and ports in the URL', () => {
      expect(
        resolveLane(lanes, 'https://PLUMBER.gov.sg:443/webhooks/abc')?.name,
      ).toBe('plumber')
    })

    it('returns undefined when nothing matches or the URL is invalid', () => {
      const strict = [lane({ name: 'plumber', hosts: ['plumber.gov.sg'] })]
      expect(resolveLane(strict, 'https://example.com')).toBeUndefined()
      expect(resolveLane(strict, 'not a url')).toBeUndefined()
    })
  })

  describe('defaultMaxConcurrent', () => {
    it('uses the configured value when given', () => {
      expect(defaultMaxConcurrent(lane({ rps: 200, maxConcurrent: 7 }))).toBe(7)
    })

    it('defaults to twice the rate for limited lanes and 200 for unlimited', () => {
      expect(defaultMaxConcurrent(lane({ rps: 200 }))).toBe(400)
      expect(defaultMaxConcurrent(lane({ rps: 0.5 }))).toBe(1)
      expect(defaultMaxConcurrent(lane({ rps: null }))).toBe(200)
    })
  })
})
