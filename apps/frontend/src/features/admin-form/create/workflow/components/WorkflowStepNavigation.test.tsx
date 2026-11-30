import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { render } from '~/test-utils'

import { WorkflowStepNavigation } from './WorkflowStepNavigation'

const device = vi.hoisted(() => ({ mobile: false }))
vi.mock('~hooks/useIsMobile', () => ({ useIsDesktop: () => !device.mobile }))

const steps = [
  { _id: 'first', step_name: 'Review' },
  { _id: 'middle', step_name: 'Review' },
  { _id: 'last' },
]
const setup = (number = steps.length) =>
  render(
    <section data-workflow-scroll-pane="" data-testid="pane">
      <WorkflowStepNavigation steps={steps.slice(0, number)}>
        {steps.slice(0, number).map((step) => (
          <section
            key={step._id}
            data-workflow-step-id={step._id}
            aria-label={step._id}
            tabIndex={-1}
          >
            <input aria-label={'Draft ' + step._id} />
          </section>
        ))}
      </WorkflowStepNavigation>
    </section>,
  )

describe('WorkflowStepNavigation', () => {
  beforeEach(() => {
    device.mobile = false
  })
  it.each([
    [false, 1],
    [true, 3],
  ] as const)('hides the rail on mobile=%s with %s steps', (mobile, count) => {
    device.mobile = mobile
    setup(count)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Draft first' })).toBeVisible()
  })
  it('uses saved IDs for repeated names and preserves a draft when jumping between cards', async () => {
    setup()
    const nav = within(screen.getByRole('navigation'))
    const [first, middle] = nav.getAllByRole('button', { name: 'Review' })
    expect(nav.getByRole('button', { name: 'Step 3' })).toBeVisible()
    const draft = screen.getByRole('textbox', { name: 'Draft first' })
    await userEvent.type(draft, 'Unfinished')
    await userEvent.click(middle)
    expect(screen.getByRole('region', { name: 'middle' })).toHaveFocus()
    expect(middle).toHaveAttribute('aria-current', 'location')
    await userEvent.click(first)
    expect(draft).toHaveValue('Unfinished')
  })
  it('tracks the active card when the pane scrolls manually', () => {
    setup()
    const pane = screen.getByTestId('pane')
    Object.defineProperty(pane, 'clientHeight', { value: 500 })
    Object.defineProperty(pane, 'scrollHeight', { value: 1500 })
    steps.forEach((step, i) => {
      const card = screen.getByRole('region', { name: step._id })
      vi.spyOn(card, 'getBoundingClientRect').mockImplementation(
        () =>
          ({
            top: i * 500 - pane.scrollTop,
          }) as DOMRect,
      )
    })
    pane.scrollTop = 510
    fireEvent.scroll(pane)
    expect(
      screen.getAllByRole('button', { name: 'Review' })[1],
    ).toHaveAttribute('aria-current', 'location')
  })
})
