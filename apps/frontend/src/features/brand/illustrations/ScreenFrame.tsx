import { Box, BoxProps } from '@chakra-ui/react'

// Only static illustrations use a single image description. Interactive examples
// keep their own controls and labels in the accessibility tree.
export const ScreenFrame = ({
  description,
  heading,
  headingAs = 'div',
  children,
  ...props
}: BoxProps & {
  description?: string
  heading?: string
  headingAs?: 'div' | 'h3'
}) => (
  <Box
    role={description ? 'img' : undefined}
    aria-label={description}
    overflow="hidden"
    background="white"
    border="1px solid #DDE3EF"
    borderRadius="0.75rem"
    boxShadow="0 8px 24px rgba(35,72,155,0.08)"
    {...props}
  >
    {heading && (
      <Box
        as={headingAs}
        fontSize="1rem"
        fontWeight={600}
        py="1rem"
        px="var(--screen-gutter, 1.5rem)"
        borderBottom="1px solid #DDE3EF"
      >
        {heading}
      </Box>
    )}
    {children}
  </Box>
)
