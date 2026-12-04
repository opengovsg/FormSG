import { Box, ChakraProvider } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'

import { theme } from '~theme/index'

import {
  BAND_GAP,
  Spotlight,
  SPOTLIGHT_TEST_ID,
  SpotlightGroup,
  SpotlightProps,
} from './Spotlight'

const CHILD_LABEL = 'Pick a field'

const renderSpotlight = (props: Omit<SpotlightProps, 'children'>) =>
  render(
    <Spotlight {...props}>
      <button type="button">{CHILD_LABEL}</button>
    </Spotlight>,
  )

const renderGroup = ({
  activeIndex,
  isEnabled,
}: {
  activeIndex: number | null
  isEnabled?: boolean
}) =>
  render(
    <SpotlightGroup activeIndex={activeIndex} isEnabled={isEnabled}>
      <button type="button">Step name</button>
      <button type="button">Who fills this in</button>
      <button type="button">What they can see</button>
    </SpotlightGroup>,
  )

const child = () => screen.getByRole('button', { name: CHILD_LABEL })
const wrapper = () => screen.queryByTestId(SPOTLIGHT_TEST_ID)
const bands = () => screen.queryAllByTestId(SPOTLIGHT_TEST_ID)

describe('Spotlight', () => {
  it('should wrap its children when active and when merely dimmed', () => {
    const view = renderSpotlight({ isActive: true })
    expect(wrapper()).toBeInTheDocument()
    expect(child()).toBeInTheDocument()
    view.unmount()

    renderSpotlight({ isActive: false })
    expect(wrapper()).toBeInTheDocument()
    expect(child()).toBeInTheDocument()
  })

  // Requirement 4. A dimmed section stays fully interactive, so an admin can
  // scroll up and fix an earlier answer without leaving the flow.
  it('should not disable anything when inactive', () => {
    renderSpotlight({ isActive: false })

    expect(child()).toBeEnabled()
    expect(child()).not.toHaveAttribute('aria-disabled')
    expect(wrapper()).not.toHaveAttribute('aria-disabled')
    expect(wrapper()).not.toHaveAttribute('disabled')
    expect(wrapper()).not.toHaveStyle({ pointerEvents: 'none' })
  })

  // The spotlight moves on every Continue, so activation must cost no layout.
  // Design's enlargement is a transform and the ring is an outline, neither of
  // which reflows; padding and border width are what would, so they are pinned
  // identical across the two states. Re-implementing the ring as a `border`
  // reintroduces the 2px jump this replaced.
  it('should occupy the same space active as inactive', () => {
    const view = renderSpotlight({ isActive: false, hasTopBorder: true })
    const inactive = getComputedStyle(wrapper()!)
    const inactiveBox = {
      paddingTop: inactive.paddingTop,
      paddingBottom: inactive.paddingBottom,
      borderTopWidth: inactive.borderTopWidth,
      marginLeft: inactive.marginLeft,
    }
    view.unmount()

    renderSpotlight({ isActive: true, hasTopBorder: true })
    const active = getComputedStyle(wrapper()!)

    expect(active.paddingTop).toBe(inactiveBox.paddingTop)
    expect(active.paddingBottom).toBe(inactiveBox.paddingBottom)
    expect(active.borderTopWidth).toBe(inactiveBox.borderTopWidth)
    // Design rejected the inset: the lit band stays full card width.
    expect(active.marginLeft).toBe(inactiveBox.marginLeft)
    expect(active.marginLeft).toBe('0px')
  })

  // The enlargement is what design asked for in place of the inset, and it is
  // also what makes the band cover the boundary line of the section below it.
  it('should enlarge and raise the active band, and neither when inactive', () => {
    const view = renderSpotlight({ isActive: true })
    expect(getComputedStyle(wrapper()!).transform).toBe('scale(1.02)')
    expect(getComputedStyle(wrapper()!).zIndex).toBe('1')
    view.unmount()

    renderSpotlight({ isActive: false })
    expect(getComputedStyle(wrapper()!).transform).toBe('none')
    expect(getComputedStyle(wrapper()!).zIndex).toBe('0')
  })

  // Elevation comes from a theme token, not a literal. Every literal boxShadow
  // in features/ is a focus ring, so a literal here would read as one. Rendered
  // inside the theme so the token resolves, and compared with a probe that
  // uses the same token rather than with its serialised value.
  it('should elevate only the active band', () => {
    const view = render(
      <ChakraProvider theme={theme}>
        <Spotlight isActive>
          <button type="button">{CHILD_LABEL}</button>
        </Spotlight>
        <Box data-testid="shadow-probe" boxShadow="md" />
      </ChakraProvider>,
    )
    const token = getComputedStyle(screen.getByTestId('shadow-probe')).boxShadow
    expect(token).not.toBe('none')
    expect(getComputedStyle(wrapper()!).boxShadow).toBe(token)
    view.unmount()

    renderSpotlight({ isActive: false })
    expect(getComputedStyle(wrapper()!).boxShadow).toBe('none')
  })

  // The ring is colour-switched rather than switched off. `outline: none` loses
  // to the `outlineColor` longhand beside it, which painted the ring on every
  // band and showed as a rectangle around the whole group at 0.5 opacity.
  it('should show the ring only when active', () => {
    const view = renderSpotlight({ isActive: true })
    const activeRing = getComputedStyle(wrapper()!).outlineColor
    view.unmount()

    renderSpotlight({ isActive: false })
    const inactiveRing = getComputedStyle(wrapper()!).outlineColor

    expect(inactiveRing).not.toBe(activeRing)
    expect(inactiveRing).toMatch(/transparent|rgba\(0, 0, 0, 0\)/)
  })

  // Requirement 1: when off, children render untouched. Asserted as "there is
  // no wrapper at all", so nothing can leak an outline, a band or an opacity,
  // rather than checking each property in turn.
  it('should render children with no wrapper at all when disabled', () => {
    renderSpotlight({ isActive: true, isEnabled: false })

    expect(wrapper()).not.toBeInTheDocument()
    expect(child()).toBeInTheDocument()
  })
})

describe('SpotlightGroup', () => {
  it('should light exactly one band', () => {
    renderGroup({ activeIndex: 1 })

    expect(bands()).toHaveLength(3)
    const transforms = bands().map((b) => getComputedStyle(b).transform)
    expect(transforms).toEqual(['none', 'scale(1.02)', 'none'])
  })

  it('should ring exactly one band', () => {
    renderGroup({ activeIndex: 1 })
    const rings = bands().map((b) => getComputedStyle(b).outlineColor)

    expect(rings[1]).not.toMatch(/transparent|rgba\(0, 0, 0, 0\)/)
    expect(rings[0]).toMatch(/transparent|rgba\(0, 0, 0, 0\)/)
    expect(rings[2]).toMatch(/transparent|rgba\(0, 0, 0, 0\)/)
  })

  // The two lines the outline is drawn on have to go, or a grey hairline shows
  // a pixel inside the blue. The line below section N belongs to section N+1,
  // which is the whole reason the lines live in the group rather than the band.
  it('should suppress the boundary lines the active outline is drawn on', () => {
    renderGroup({ activeIndex: 1 })
    const [first, active, belowActive] = bands()

    // The first section's boundary is the card edge, so it never has a line.
    const suppressed = getComputedStyle(first).borderTopColor
    expect(getComputedStyle(active).borderTopColor).toBe(suppressed)
    expect(getComputedStyle(belowActive).borderTopColor).toBe(suppressed)
  })

  it('should draw the boundary line on a section the outline does not touch', () => {
    renderGroup({ activeIndex: 0 })
    const [first, , unaffected] = bands()

    // Section 3 is neither active nor below the active one, so its line stays.
    expect(getComputedStyle(unaffected).borderTopColor).not.toBe(
      getComputedStyle(first).borderTopColor,
    )
  })

  // The last section's lower boundary belongs to the group, not the container.
  // If the container owned that gap the last band could not reach its own line
  // and the outline would float above it while every other section's sat on it.
  it('should give the last band a lower boundary of its own', () => {
    renderGroup({ activeIndex: 0 })
    const [first, , last] = bands()

    expect(getComputedStyle(last).borderBottomColor).not.toBe(
      getComputedStyle(first).borderBottomColor,
    )
    expect(getComputedStyle(first).borderBottomColor).toMatch(
      /transparent|rgba\(0, 0, 0, 0\)/,
    )
  })

  it('should suppress the trailing boundary when the last band is lit', () => {
    renderGroup({ activeIndex: 2 })
    const [first, , last] = bands()

    expect(getComputedStyle(last).borderBottomColor).toBe(
      getComputedStyle(first).borderBottomColor,
    )
  })

  // Every boundary line gets the same clearance, which is what EditStepBlock's
  // Stack spacing already gives its sibling dividers. Halving it on the theory
  // that two bands share one gap makes the whole card tighter than it is today.
  it('should clear every boundary line by the same amount', () => {
    renderGroup({ activeIndex: 1 })
    render(<Box data-testid="gap-probe" py={BAND_GAP} />)
    const gap = getComputedStyle(screen.getByTestId('gap-probe')).paddingTop

    bands().forEach((band) => {
      const style = getComputedStyle(band)
      expect(style.paddingTop).toBe(gap)
      expect(style.paddingBottom).toBe(gap)
    })
  })

  it('should light nothing when there is no active section', () => {
    renderGroup({ activeIndex: null })

    expect(bands().map((b) => getComputedStyle(b).transform)).toEqual([
      'none',
      'none',
      'none',
    ])
  })

  // Spotlight-off keeps the plain structure: sibling dividers, no bands.
  // Asserted as structure rather than styling, because "looks the same" is
  // exactly what a band with neutral styling would pass.
  it('should render sibling dividers and no bands when disabled', () => {
    renderGroup({ activeIndex: 0, isEnabled: false })

    expect(bands()).toHaveLength(0)
    // Two between the three sections, plus the group's trailing boundary.
    expect(screen.getAllByRole('separator')).toHaveLength(3)
    expect(
      screen.getByRole('button', { name: 'Who fills this in' }),
    ).toBeInTheDocument()
  })
})
