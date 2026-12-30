import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { BiLogInCircle } from 'react-icons/bi'
import { Box, Stack } from '@chakra-ui/react'

import {
  FORM_RESPONDENT_NOT_WHITELISTED_ERROR_MESSAGE,
  FORM_SINGLE_SUBMISSION_VALIDATION_ERROR_MESSAGE,
} from 'formsg-shared/constants'
import { FormAuthType } from 'formsg-shared/types/form'
import { TablesNricUse } from 'formsg-shared/types/tables'

import InlineMessage from '~/components/InlineMessage'

import { useIsMobile } from '~hooks/useIsMobile'
import Button from '~components/Button'

import { usePublicAuthMutations } from '~features/public-form/mutations'
import { usePublicFormContext } from '~features/public-form/PublicFormContext'

import { AuthImageSvgr } from './AuthImageSvgr'
import { FormAuthMessage } from './FormAuthMessage'

const getDispayedAuthTypeText = (
  authType: Exclude<FormAuthType, FormAuthType.NIL>,
  t: (key: string) => string,
) => {
  switch (authType) {
    case FormAuthType.SP:
    case FormAuthType.MyInfo:
      return t('features.publicForm.components.formAuth.authType.singpass')
    case FormAuthType.CP:
      return t(
        'features.publicForm.components.formAuth.authType.singpassCorporate',
      )
  }
}

export interface FormAuthProps {
  authType: Exclude<FormAuthType, FormAuthType.NIL>
  // Step 1 only. Undefined on a later MRF step's login, which shows no notice.
  isSubmitterIdCollectionEnabled?: boolean
  tablesNricUse?: TablesNricUse
  hasSingleSubmissionValidationError: boolean
  hasRespondentNotWhitelistedError: boolean
}

export const FormAuth = ({
  authType,
  isSubmitterIdCollectionEnabled,
  tablesNricUse,
  hasSingleSubmissionValidationError,
  hasRespondentNotWhitelistedError,
}: FormAuthProps): JSX.Element => {
  const { t } = useTranslation()
  const { formId, form, mrfStepAuthTarget } = usePublicFormContext()

  const buttonColorScheme = useMemo(() => {
    if (!form) return
    return `theme-${form.startPage.colorTheme}` as const
  }, [form])

  const isMobile = useIsMobile()
  const { handleLoginMutation } = usePublicAuthMutations({
    formId,
    authType,
    mrfStep: mrfStepAuthTarget,
  })
  const displayedAuthTypeText = getDispayedAuthTypeText(authType, t)

  return (
    <Box
      bg="white"
      mt={{ base: '1.5rem', md: 0 }}
      mb="1.5rem"
      py="4rem"
      px={{ base: '1.5rem', md: '2.5rem' }}
    >
      <Stack spacing="1.5rem" align="center">
        <AuthImageSvgr />
        <Button
          colorScheme={buttonColorScheme}
          isFullWidth={isMobile}
          rightIcon={isMobile ? undefined : <BiLogInCircle fontSize="1.5rem" />}
          onClick={() => handleLoginMutation.mutate()}
          isLoading={handleLoginMutation.isLoading}
        >
          {t('features.publicForm.components.formAuth.loginButton', {
            authType: displayedAuthTypeText,
          })}
        </Button>
        <FormAuthMessage
          isSubmitterIdCollectionEnabled={isSubmitterIdCollectionEnabled}
          tablesNricUse={tablesNricUse}
          authType={authType}
        />
        {hasSingleSubmissionValidationError ? (
          <InlineMessage variant="error">
            {FORM_SINGLE_SUBMISSION_VALIDATION_ERROR_MESSAGE}
          </InlineMessage>
        ) : null}
        {hasRespondentNotWhitelistedError ? (
          <InlineMessage variant="error">
            {FORM_RESPONDENT_NOT_WHITELISTED_ERROR_MESSAGE}
          </InlineMessage>
        ) : null}
      </Stack>
    </Box>
  )
}
