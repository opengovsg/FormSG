import { Children } from 'react'
import { Box, BoxProps, Divider, Stack, StackProps } from '@chakra-ui/layout'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'

export interface DrawerContentContainerProps extends StackProps {
  children: React.ReactNode
}

const TALL_SCREEN = '@media (min-height: 37.5em)'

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
  return (
    <Stack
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
              {...(isSticky &&
                (index === lastIndex
                  ? stickyLastSectionProps
                  : scrollClearOfBarProps))}
            >
              {child}
            </Box>
          ),
      )}
    </Stack>
  )
}
