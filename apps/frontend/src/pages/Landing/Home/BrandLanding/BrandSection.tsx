import { Box, BoxProps } from '@chakra-ui/react'

const gutter = (edge: number) =>
  'max(18px, calc(' + edge + 'px - var(--brand-inset)))'
export const BrandSection = ({
  isInsetPanel,
  mobilePadding = '44px 12px',
  ...props
}: BoxProps & { isInsetPanel?: boolean; mobilePadding?: string }) => (
  <Box
    as="section"
    p={{ base: mobilePadding, md: '88px 40px', lg: '120px 64px' }}
    {...(isInsetPanel && {
      mx: 'var(--brand-inset)',
      borderRadius: 'var(--brand-radius)',
      px: { base: gutter(20), md: gutter(40), lg: gutter(64) },
    })}
    {...props}
  />
)
