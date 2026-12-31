import { useTranslation } from 'react-i18next'
import { Box, List, ListItem } from '@chakra-ui/react'

import InlineMessage from '~components/InlineMessage'

import { useIsMrfStepLoginEnabled } from '~features/admin-form/create/workflow/hooks/useIsMrfStepLoginEnabled'

interface AuthSettingsDisabledExplanationTextProps {
  isFormPublic: boolean
  containsMyInfoFields: boolean
  containsLoginIdentityFields: boolean
  isSubmitterIdCollectionEnabled?: boolean
  // Multi-respondent forms where only Step 1 can log in.
  isMrfFirstStepOnly?: boolean
}

const FORM_IS_PUBLIC_DISABLED_EXPLANATION_TEXT =
  'To change Singpass settings, close your form to new responses.'
const FORM_HAS_MYINFO_FIELDS =
  'To change your Singpass authentication mode, remove all existing Myinfo fields.'

export const AuthSettingsDisabledExplanationText = ({
  isFormPublic,
  containsMyInfoFields,
  containsLoginIdentityFields,
  isSubmitterIdCollectionEnabled = false,
  isMrfFirstStepOnly = false,
}: AuthSettingsDisabledExplanationTextProps) => {
  const { t } = useTranslation()
  const isStepLoginOn = useIsMrfStepLoginEnabled()

  const infoboxTextArray: string[] = []
  if (isMrfFirstStepOnly) {
    infoboxTextArray.push(
      t('features.adminForm.settings.general.singpass.mrfFirstStep'),
    )
  }

  if (isFormPublic) {
    infoboxTextArray.push(
      isStepLoginOn
        ? t('features.adminForm.settings.singpass.closeFormToEditLogin')
        : FORM_IS_PUBLIC_DISABLED_EXPLANATION_TEXT,
    )
  }

  if (
    containsMyInfoFields ||
    (containsLoginIdentityFields && !isSubmitterIdCollectionEnabled)
  ) {
    infoboxTextArray.push(FORM_HAS_MYINFO_FIELDS)
  }

  if (containsLoginIdentityFields && isSubmitterIdCollectionEnabled) {
    infoboxTextArray.push(
      t(
        'features.adminForm.settings.singpass.submitterIdCollection.loginFieldsLockAuth',
      ),
    )
  }

  const infoboxTextComponent = infoboxTextArray.length ? (
    infoboxTextArray.length > 1 ? (
      <InlineMessage mb="1rem">
        <List styleType="disc" pl="1.5rem" m={0}>
          {infoboxTextArray.map((text, i) => (
            <ListItem key={i}>{text}</ListItem>
          ))}
        </List>
      </InlineMessage>
    ) : (
      <InlineMessage mb="1rem">{infoboxTextArray.join(' ')}</InlineMessage>
    )
  ) : null

  return <Box my="2.5rem">{infoboxTextComponent}</Box>
}
