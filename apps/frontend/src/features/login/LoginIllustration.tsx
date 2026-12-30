import { Box, Center } from '@chakra-ui/react'

import { useIsDesktop } from '~hooks/useIsMobile'

import { LoginBlocks } from '~features/brand/illustrations/LoginBlocks'
import { MagneticArea } from '~features/brand/magnets'

export default function LoginIllustration() {
  const desktop = useIsDesktop()
  return (
    <MagneticArea mode="login">
      <Center h="100%" overflow="hidden">
        <Box w="100%" maxW={desktop ? '29rem' : '30rem'}>
          <LoginBlocks compact={!desktop} />
        </Box>
      </Center>
    </MagneticArea>
  )
}
