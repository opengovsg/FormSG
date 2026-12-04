import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Flex, Text, useDisclosure } from '@chakra-ui/react'

import { FormId } from 'formsg-shared/types/form/form'

import Link from '~components/Link'

import { SettingsUnsupportedSvgr } from '~features/admin-form/settings/svgrs/SettingsUnsupportedSvgr'
import { CreateFormFlowStates } from '~features/workspace/components/CreateFormModal/CreateFormWizardContext'
import { DuplicateFormModal } from '~features/workspace/components/DuplicateFormModal'

export const PaymentsUnsupportedMsg = (): JSX.Element => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.settings.payments.paymentUnsupportedMsg',
  })
  const { formId } = useParams()
  const dupeModal = useDisclosure()
  return (
    <Flex justify="center" flexDir="column" textAlign="center">
      <Text textStyle="h2" as="h2" color="primary.500" mb="1rem">
        {t('shortDescription')}
      </Text>
      <Text textStyle="body-1" color="secondary.500" mb="2.5rem">
        {t('longDescription')}&nbsp;
        <Link cursor="pointer" onClick={dupeModal.onOpen}>
          {t('duplicateLink')}
        </Link>{' '}
        {t('duplicateSuffix')}
      </Text>
      <SettingsUnsupportedSvgr />
      <DuplicateFormModal
        isOpen={dupeModal.isOpen}
        onClose={dupeModal.onClose}
        formIdToDuplicate={formId as FormId}
        initialStep={CreateFormFlowStates.StorageModeDetails}
      />
    </Flex>
  )
}
