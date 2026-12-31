import { Flex } from '@chakra-ui/react'

const BottomHugBox = ({
  children,
  alignRight = false,
}: {
  children: JSX.Element
  alignRight?: boolean
}) => {
  return (
    <Flex
      position="fixed"
      bottom="1.5rem"
      left={alignRight ? undefined : '50%'}
      right={alignRight ? '1.5rem' : undefined}
      transform={alignRight ? undefined : 'translateX(-50%)'}
      // Must sit above docked page chrome (e.g. the field list drawer's sticky
      // section headers, which use zIndex="docked"), but below overlay/modal so
      // real dialogs still cover it.
      zIndex="sticky"
    >
      <Flex
        px="1.5rem"
        py="1rem"
        bgColor="white"
        boxShadow="md"
        borderRadius="0.25rem"
        width="fit-content"
      >
        {children}
      </Flex>
    </Flex>
  )
}

export default BottomHugBox
