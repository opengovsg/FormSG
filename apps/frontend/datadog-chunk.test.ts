import './datadog-chunk'

import { datadogRum } from '@datadog/browser-rum'

vi.mock('@datadog/browser-rum', () => ({
  datadogRum: {
    init: vi.fn(),
    setGlobalContextProperty: vi.fn(),
    startSessionReplayRecording: vi.fn(),
  },
}))

const formId = '620115cf3bc125001349fa01'

describe('publishing click measurements', () => {
  it.each(['Settings', 'Share', undefined])(
    'preserves the existing click and adds its form and optional opening source (%s)',
    (source) => {
      const button = document.createElement('button')
      button.dataset.formStatusFormId = formId
      if (source) button.dataset.formStatusSource = source
      const icon = button.appendChild(document.createElement('span'))
      const click = new MouseEvent('click', { bubbles: true })
      icon.dispatchEvent(click)
      const name = source ? 'Activate form' : 'Copy respondent form link'
      const event = {
        type: 'action' as const,
        action: { type: 'click' as const, target: { name } },
        view: { url: 'https://form.gov.sg/dashboard' },
        context: { existing: 'value' },
      }
      const beforeSend = vi.mocked(datadogRum.init).mock.calls[0][0].beforeSend!
      // Only the fields inspected by this callback are needed in this fixture.
      expect(
        beforeSend(event as unknown as Parameters<typeof beforeSend>[0], {
          events: [click],
        }),
      ).toBe(true)
      expect(event.action.target.name).toBe(name)
      expect(event.context).toEqual({
        existing: 'value',
        form_id: formId,
        ...(source && { activation_source: source }),
      })
    },
  )
})
