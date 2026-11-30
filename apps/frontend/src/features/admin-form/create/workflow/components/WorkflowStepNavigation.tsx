import { ReactNode, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Flex, ListItem } from '@chakra-ui/react'

import { FormWorkflowStepDto } from 'formsg-shared/types'

import { useIsDesktop } from '~hooks/useIsMobile'
import {
  SectionNavigationLink,
  SectionNavigationList,
} from '~components/SectionNavigation'

import { getWorkflowStepLabel } from '../utils/getWorkflowStepLabel'

type NavigationStep = Pick<FormWorkflowStepDto, '_id' | 'step_name'>
const STEP_OFFSET = 16

// Pages are also rendered on their own (e.g. Storybook), where the document
// scrolls instead of the nested admin pane.
const getScrollPane = (region: HTMLElement) => {
  const pane = region.closest<HTMLElement>('[data-workflow-scroll-pane]')
  return pane && pane.scrollHeight > pane.clientHeight
    ? pane
    : document.documentElement
}

const getPaneTop = (pane: HTMLElement) =>
  pane === document.documentElement ? 0 : pane.getBoundingClientRect().top

export const WorkflowStepNavigation = ({
  steps,
  children,
}: {
  steps?: readonly NavigationStep[]
  children: ReactNode
}) => {
  const { t } = useTranslation()
  const desktop = useIsDesktop()
  const content = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState<string>()
  // A short card near the end of a pane may never reach the top. Keep the
  // clicked card current until the user scrolls away from its landing point.
  const clicked = useRef<{ id: string; scrollTop: number }>()
  const visible = desktop && !!steps && steps.length >= 2
  const label = t('features.adminForm.sidebar.workflow.aria.navigateSteps')

  useEffect(() => {
    if (!visible) return
    const region = content.current
    if (!region) return
    const sync = () => {
      const pane = getScrollPane(region)
      const cards = Array.from(
        region.querySelectorAll<HTMLElement>('[data-workflow-step-id]'),
      )
      if (
        clicked.current &&
        Math.abs(clicked.current.scrollTop - pane.scrollTop) < 1 &&
        cards.some(
          (card) => card.dataset.workflowStepId === clicked.current?.id,
        )
      )
        return
      clicked.current = undefined
      const top = getPaneTop(pane) + STEP_OFFSET + 1
      const atEnd =
        pane.scrollTop > 0 &&
        pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 1
      const current = atEnd
        ? cards[cards.length - 1]
        : (cards
            .filter((card) => card.getBoundingClientRect().top <= top)
            .pop() ?? cards[0])
      setActiveId(current?.dataset.workflowStepId)
    }
    sync()
    document.addEventListener('scroll', sync, { capture: true, passive: true })
    const observer = new ResizeObserver(sync)
    observer.observe(getScrollPane(region))
    observer.observe(region)
    return () => {
      document.removeEventListener('scroll', sync, true)
      observer.disconnect()
    }
  }, [steps, visible])

  const navigate = (id: string) => {
    const region = content.current
    if (!region) return
    const pane = getScrollPane(region)
    const card = Array.from(
      region.querySelectorAll<HTMLElement>('[data-workflow-step-id]'),
    ).find((card) => card.dataset.workflowStepId === id)
    if (!card) return
    pane.scrollTop +=
      card.getBoundingClientRect().top - getPaneTop(pane) - STEP_OFFSET
    clicked.current = { id, scrollTop: pane.scrollTop }
    setActiveId(id)
    card.focus({ preventScroll: true })
  }

  return (
    <Flex
      maxW={visible ? '57rem' : '42.5rem'}
      mx="auto"
      gap={visible ? '1.5rem' : 0}
    >
      {visible && (
        <Box
          as="nav"
          aria-label={label}
          w="clamp(8rem,18%,13rem)"
          flexShrink={0}
          pos="sticky"
          top="1rem"
          alignSelf="flex-start"
          maxH="calc(100dvh - 10rem)"
          overflowY="auto"
          pl="1.5rem"
        >
          <SectionNavigationList label={label} top="0">
            {steps.map((step, i) => (
              <ListItem
                key={step._id}
                listStyleType="none"
                overflowWrap="anywhere"
              >
                <SectionNavigationLink
                  isActive={(activeId ?? steps[0]._id) === step._id}
                  onClick={() => navigate(step._id)}
                >
                  {getWorkflowStepLabel({
                    stepNumber: i,
                    stepName: step.step_name,
                    stepWord: t('features.common.entities.step'),
                  })}
                </SectionNavigationLink>
              </ListItem>
            ))}
          </SectionNavigationList>
        </Box>
      )}
      <Box ref={content} flex={1} minW={0} maxW="42.5rem">
        {children}
      </Box>
    </Flex>
  )
}
