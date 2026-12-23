import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Circle, Flex, Text } from '@chakra-ui/layout'

import { FormArchiveMetadata, FormStatus } from 'formsg-shared/types/form/form'

import { useIsFormArchivePending } from '~features/admin-form/common/archive/useIsFormArchivePending'

export interface FormStatusLabelProps {
  status: FormStatus
  archiveMetadata?: FormArchiveMetadata
}

export const FormStatusLabel = ({
  status,
  archiveMetadata,
}: FormStatusLabelProps): JSX.Element => {
  const { t } = useTranslation()
  const { closed, open, archived } = t('features.common.formStatus', {
    returnObjects: true,
  })
  const isArchivePending = useIsFormArchivePending({ archiveMetadata })
  const renderMeta = useMemo(() => {
    if (isArchivePending) {
      return { label: archived, circleColor: 'neutral.400' }
    }
    switch (status) {
      case FormStatus.Private:
        return { label: closed, circleColor: 'neutral.500' }
      case FormStatus.Public:
        return { label: open, circleColor: 'success.500' }
      default:
        throw new Error('Should never happen')
    }
  }, [status, closed, open, archived, isArchivePending])

  return (
    <Flex align="center">
      <Circle size="0.5rem" mr="0.5rem" bg={renderMeta.circleColor} />
      <Text textStyle="body-2">{renderMeta.label}</Text>
    </Flex>
  )
}
