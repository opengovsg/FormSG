import { ReactNode } from 'react'
import {
  Box,
  chakra,
  UnorderedList,
  useStyleConfig,
  VisuallyHidden,
} from '@chakra-ui/react'

export const SectionNavigationList = ({
  top,
  label,
  children,
}: {
  top: string
  label: string
  children: ReactNode
}) => (
  <UnorderedList
    pos="sticky"
    top={top}
    spacing="1.25rem"
    alignSelf="flex-start"
    alignItems="flex-start"
    marginInlineStart={0}
    marginEnd="1rem"
    aria-label={label}
  >
    {children}
  </UnorderedList>
)

export const SectionNavigationLink = ({
  isActive,
  activeColorScheme = 'secondary',
  screenReaderPrefix,
  onClick,
  children,
}: {
  isActive: boolean
  activeColorScheme?: 'primary' | 'secondary'
  screenReaderPrefix?: string
  onClick: () => void
  children: ReactNode
}) => {
  const activeColor =
    activeColorScheme === 'primary' ? 'primary.500' : 'secondary.700'
  const styles = useStyleConfig('Link', {
    colorScheme: isActive ? activeColorScheme : 'secondary',
    variant: 'standalone',
  })

  return (
    <chakra.button
      __css={styles}
      _focus={
        activeColorScheme === 'primary'
          ? { boxShadow: '0 0 0 2px var(--chakra-colors-primary-500)' }
          : undefined
      }
      fontWeight={isActive ? 500 : 400}
      alignItems="center"
      pos="relative"
      display="flex"
      pl="0.5rem"
      textAlign="start"
      color={isActive ? activeColor : 'secondary.400'}
      type="button"
      aria-current={isActive ? 'location' : undefined}
      onClick={onClick}
    >
      {isActive && (
        <Box
          pos="absolute"
          left="-1.5rem"
          w="1.5rem"
          h="2px"
          bg={activeColor}
          aria-hidden
        />
      )}
      {screenReaderPrefix && (
        <VisuallyHidden>{screenReaderPrefix}</VisuallyHidden>
      )}
      <span>{children}</span>
    </chakra.button>
  )
}
