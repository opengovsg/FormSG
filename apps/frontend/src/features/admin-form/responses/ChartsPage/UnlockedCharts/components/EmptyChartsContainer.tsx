import { ReactNode } from 'react'
import { Box, Divider, Flex, Stack, Text } from '@chakra-ui/react'

import { useResultsNavLayout } from '../../../components/FormResultsNavbar'
import { ChartsSvgr } from '../assets/svgr/ChartsSvgr'

import { ChartsSupportedFieldsInfoBox } from './ChartsSupportedFieldsInfoBox'

export const EmptyChartsContainer = ({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children?: ReactNode
}): JSX.Element => {
  const { bleed: resultsNavBleed } = useResultsNavLayout()
  return (
    <Flex
      flexDir="column"
      align="center"
      py="4rem"
      px={{ base: '1.5rem', md: '1.75rem', lg: '2rem' }}
      {...resultsNavBleed}
    >
      <Stack spacing="1rem" align="center">
        <Text as="h2" color="primary.500" textStyle="h2" whiteSpace="pre-wrap">
          {title}
        </Text>
        <Text textStyle="body-1" color="secondary.500" mb="0.5rem">
          {subtitle}
        </Text>
        {children}
        <Box pb="2.5rem" pt="0.5rem">
          <ChartsSvgr />
        </Box>
        <Divider />
        <ChartsSupportedFieldsInfoBox />
      </Stack>
    </Flex>
  )
}
