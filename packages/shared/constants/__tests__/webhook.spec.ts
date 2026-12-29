import { getWebhookPlatform, isSendBackBlockedByWebhook } from '../webhook'

const platforms = { 'plumber.gov.sg': 'Plumber' }

describe('getWebhookPlatform', () => {
  it.each([
    ['https://plumber.gov.sg/webhooks/abc', 'Plumber'],
    ['https://staging.PLUMBER.gov.sg/webhooks/abc', 'Plumber'],
    ['https://notplumber.gov.sg/webhooks/abc', undefined],
    ['https://plumber.gov.sg.example.com/webhooks/abc', undefined],
    ['https://example.com/?next=plumber.gov.sg', undefined],
    ['not a url', undefined],
    ['', undefined],
  ])('names the platform for %s', (url, expected) => {
    expect(getWebhookPlatform(platforms, url)).toBe(expected)
  })

  it('uses "*" only for webhooks that are not listed by domain', () => {
    const withAny = { '*': 'any system', ...platforms }

    expect(getWebhookPlatform(withAny, 'https://plumber.gov.sg/a')).toBe(
      'Plumber',
    )
    expect(getWebhookPlatform(withAny, 'https://example.com/a')).toBe(
      'any system',
    )
  })
})

describe('isSendBackBlockedByWebhook', () => {
  it.each([
    ['', platforms, false],
    ['', {}, false],
    ['https://plumber.gov.sg/webhooks/abc', platforms, false],
    ['https://plumber.gov.sg/webhooks/abc', {}, true],
    ['https://example.com/a', platforms, true],
    ['https://example.com/a', { '*': 'any system' }, false],
  ])('for webhook "%s" with %j returns %s', (url, allowed, expected) => {
    expect(isSendBackBlockedByWebhook(allowed, url)).toBe(expected)
  })
})
