import { Children, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BiDownArrowAlt } from 'react-icons/bi'
import { Box, BoxProps, Divider, Stack, StackProps } from '@chakra-ui/layout'
import { keyframes, usePrefersReducedMotion } from '@chakra-ui/react'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'

import Button from '~components/Button'

export interface DrawerContentContainerProps extends StackProps {
  children: React.ReactNode
}

const TALL_SCREEN = '@media (min-height: 37.5em)'

// 2rem of blank space, plus a sliver too small to be worth a hint.
const MIN_SCROLL_PX = 48

// Outlasts the drawer's opening animation, when narrow content looks too tall.
const HINT_DELAY = '0.3s'
const fadeIn = keyframes({ from: { opacity: 0 } })

const stickyLastSectionProps: BoxProps = {
  sx: {
    [TALL_SCREEN]: {
      pos: 'sticky',
      zIndex: 1,
      bottom: '-2rem',
      mt: 'calc(-2rem - 1px)',
      mb: '-2rem',
      py: '2rem',
      bg: 'white',
      borderTop: '1px solid',
      borderColor: 'neutral.300',
      transition: 'box-shadow 0.2s',
      '&[data-more-below]': {
        boxShadow: 'md',
        transitionDelay: HINT_DELAY,
      },
    },
  },
}

const scrollClearOfBarProps: BoxProps = {
  sx: {
    [TALL_SCREEN]: {
      '& *': { scrollMarginBottom: { base: '15rem', md: '10rem' } },
    },
  },
}

/**
 * Component to provide consistent padding to rendered builder/edit field drawer
 * content. Used as some fields may have tabs that do not need this padding yet.
 */
export const CreatePageDrawerContentContainer = ({
  children,
  ...props
}: DrawerContentContainerProps): JSX.Element => {
  const isSticky = useFeatureIsOn(featureFlags.builderStickySaveBar)
  const lastIndex = Children.count(children) - 1

  const { t } = useTranslation()
  const prefersReducedMotion = usePrefersReducedMotion()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [isMoreBelow, setIsMoreBelow] = useState(false)
  const [isAtTop, setIsAtTop] = useState(true)

  const checkScroll = () => {
    const el = scrollRef.current
    if (!el) return
    setIsAtTop(el.scrollTop < MIN_SCROLL_PX)
    setIsMoreBelow(
      el.scrollHeight - el.clientHeight - el.scrollTop > MIN_SCROLL_PX,
    )
  }

  // Settings can appear or grow without a scroll, e.g. when a toggle opens.
  useEffect(() => {
    const el = scrollRef.current
    if (!isSticky || !el) return
    const observer = new ResizeObserver(checkScroll)
    observer.observe(el)
    Array.from(el.children).forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [isSticky, children])

  const scrollToMore = () =>
    scrollRef.current?.scrollBy({
      top: scrollRef.current.clientHeight * 0.6,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })

  return (
    <Stack
      ref={scrollRef}
      onScroll={isSticky ? checkScroll : undefined}
      py="2rem"
      flexDir="column"
      flex={1}
      pos="relative"
      overflow="auto"
      divider={<Divider />}
      spacing="2rem"
      {...props}
    >
      {Children.map(
        children,
        (child, index) =>
          child && (
            <Box
              px="1.5rem"
              data-more-below={
                (isSticky && index === lastIndex && isMoreBelow) || undefined
              }
              {...(isSticky &&
                (index === lastIndex
                  ? stickyLastSectionProps
                  : scrollClearOfBarProps))}
            >
              {isSticky && index === lastIndex && isMoreBelow && isAtTop && (
                <Button
                  aria-hidden
                  tabIndex={-1}
                  variant="clear"
                  colorScheme="secondary"
                  size="xs"
                  bg="secondary.100"
                  _hover={{ bg: 'secondary.200' }}
                  borderRadius="full"
                  rightIcon={<BiDownArrowAlt />}
                  onClick={scrollToMore}
                  animation={`${fadeIn} 0.2s ${HINT_DELAY} backwards`}
                  sx={{
                    display: 'none',
                    [TALL_SCREEN]: {
                      display: 'inline-flex',
                      pos: 'absolute',
                      bottom: 'calc(100% + 0.75rem)',
                      left: '50%',
                      transform: 'translateX(-50%)',
                    },
                  }}
                >
                  {t('features.common.moreSettings')}
                </Button>
              )}
              {child}
            </Box>
          ),
      )}
    </Stack>
  )
}
