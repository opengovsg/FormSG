import { useTranslation } from 'react-i18next'
import { Container, Flex } from '@chakra-ui/react'

import { useIsFormArchivePending } from '~features/admin-form/common/archive/useIsFormArchivePending'
import { useAdminForm } from '~features/admin-form/common/queries'
import { FormActivationSvg } from '~features/admin-form/settings/components/FormActivationSvg'

import { ArchivedResponsesCount } from '../../components/ArchivedResponsesCount'
import { useResultsNavLayout } from '../../components/FormResultsNavbar'
import { SecretKeyVerification } from '../../components/SecretKeyVerification'
import { EmptyResponses } from '../common/EmptyResponses'

import { useStorageResponsesContext } from './StorageResponsesContext'
import { UnlockedResponses } from './UnlockedResponses'

export const StorageResponsesTab = (): JSX.Element => {
  const { t } = useTranslation()
  const { bleed: resultsNavBleed } = useResultsNavLayout()
  const { totalResponsesCount, secretKey } = useStorageResponsesContext()
  const { data: form } = useAdminForm()
  const isArchivePending = useIsFormArchivePending(form)

  if (totalResponsesCount === 0) {
    return <EmptyResponses />
  }

  if (isArchivePending) {
    return (
      <Flex
        flexDir="column"
        align="center"
        px={{ base: '1.5rem', md: '1.75rem', lg: '2rem' }}
        {...resultsNavBleed}
      >
        <Container p={0} maxW="42.5rem">
          <ArchivedResponsesCount heroSvg={<FormActivationSvg />} />
        </Container>
      </Flex>
    )
  }

  return secretKey ? (
    <UnlockedResponses />
  ) : (
    <Flex
      flexDir="column"
      align="center"
      px={{ base: '1.5rem', md: '1.75rem', lg: '2rem' }}
      {...resultsNavBleed}
    >
      <Container p={0} maxW="42.5rem">
        <SecretKeyVerification
          heroSvg={<FormActivationSvg />}
          ctaText={t(
            'features.adminForm.responses.responsesPage.storage.storageResponsesTab.secretKeyVerification.ctaText',
          )}
          label={t(
            'features.adminForm.responses.responsesPage.storage.storageResponsesTab.secretKeyVerification.label',
          )}
        />
      </Container>
    </Flex>
  )
}
