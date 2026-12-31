import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Container,
  Divider,
  Flex,
  Skeleton,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react'

import { isNonEmpty } from 'formsg-shared/utils/isNonEmpty'

import {
  DateRangePicker,
  dateRangePickerHelper,
} from '~components/DateRangePicker'

import { useAdminForm } from '~features/admin-form/common/queries'

import { DecryptedSubmission } from '../../AdminSubmissionsService'
import { useResultsNavLayout } from '../../components/FormResultsNavbar'
import { useStorageResponsesContext } from '../../ResponsesPage/storage'
import { useAllSubmissionData } from '../queries'

import { EmptyChartsContainer } from './components/EmptyChartsContainer'
import { FormChart } from './components/FormChart'
import { LazyMount } from './components/LazyMount'
import WordCloud from './components/WordCloud'
import { aggregateResponses } from './aggregateResponses'

const EMPTY_SUBMISSIONS: DecryptedSubmission[] = []

const CHART_PLACEHOLDER_HEIGHT = '28rem'

export const UnlockedChartsContainer = () => {
  const { contentPr } = useResultsNavLayout()
  const { t } = useTranslation()
  const { data: form, isLoading: isFormLoading } = useAdminForm()
  const { dateRange, setDateRange } = useStorageResponsesContext()
  const {
    data: decryptedContent = EMPTY_SUBMISSIONS,
    isLoading: isDecryptionLoading,
  } = useAllSubmissionData(dateRange)

  const isLoading = isFormLoading || isDecryptionLoading

  const renderedCharts = useMemo(() => {
    if (isLoading || !form) return []
    const aggregates = aggregateResponses(form.form_fields, decryptedContent)
    return form.form_fields
      .map((formField, idx) => {
        const aggregate = aggregates.get(formField._id)
        if (!aggregate) return null
        const questionTitle = `${idx + 1}. ${formField.title}`

        if (aggregate.kind === 'words') {
          if (!aggregate.words.length) return null
          return (
            <LazyMount placeholderHeight={CHART_PLACEHOLDER_HEIGHT} key={idx}>
              <WordCloud
                words={aggregate.words}
                questionTitle={questionTitle}
              />
            </LazyMount>
          )
        }

        if (aggregate.counts.length === 0) return null
        return (
          <LazyMount placeholderHeight={CHART_PLACEHOLDER_HEIGHT} key={idx}>
            <FormChart
              title={questionTitle}
              rawTitle={formField.title}
              formField={formField}
              data={aggregate.counts}
            />
          </LazyMount>
        )
      })
      .filter(isNonEmpty)
  }, [decryptedContent, form, isLoading])

  if (!isFormLoading && !form) return null

  return (
    <Flex flexDir="column" pr={contentPr}>
      <Flex
        direction={{ base: 'column', sm: 'row' }}
        justifySelf={{ base: 'start', sm: 'end' }}
        alignSelf="center"
        maxW="100%"
        mb="2.5rem"
        alignItems={{ base: 'flex-start', md: 'center' }}
        justifyContent="space-between"
        w="100%"
        gap="1rem"
      >
        <Flex direction="column">
          <Text textStyle="h4" mb="0.125rem">
            <Text as="span" color="primary.500">
              {decryptedContent.length}
            </Text>
            {' ' +
              t(
                'features.adminForm.responses.charts.unlockedChartsContainer.responsesRetrieved',
                { responsesRetrieved: decryptedContent.length },
              )}
          </Text>
        </Flex>
        <DateRangePicker
          value={dateRangePickerHelper.dateStringToDatePickerValue(dateRange)}
          onChange={(nextDateRange) => {
            setDateRange(
              dateRangePickerHelper.datePickerValueToDateString(nextDateRange),
            )
          }}
        />
      </Flex>
      <Skeleton isLoaded={!isLoading}>
        {renderedCharts.length > 0 ? (
          <VStack divider={<Divider />} gap="1.5rem">
            {renderedCharts}
          </VStack>
        ) : decryptedContent.length === 0 ? (
          <Container p={0} maxW="42.5rem">
            <Stack spacing="1rem" align="center">
              <Text
                as="h2"
                color="primary.500"
                textStyle="h2"
                whiteSpace="pre-wrap"
              >
                {t(
                  'features.adminForm.responses.charts.unlockedChartsContainer.noChartsForDateRange.title',
                )}
              </Text>
              <Text
                textStyle="body-1"
                color="secondary.500"
                mb="0.5rem"
                align="center"
              >
                {t(
                  'features.adminForm.responses.charts.unlockedChartsContainer.noChartsForDateRange.subtitle',
                )}
              </Text>
            </Stack>
          </Container>
        ) : (
          <EmptyChartsContainer
            title={t(
              'features.adminForm.responses.charts.emptyChartContainer.noSupportedFields.title',
            )}
            subtitle={t(
              'features.adminForm.responses.charts.emptyChartContainer.noSupportedFields.subtitle',
            )}
          />
        )}
      </Skeleton>
    </Flex>
  )
}
