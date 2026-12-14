import { useTranslation } from 'react-i18next'
import {
  Box,
  ListItem,
  SpaceProps,
  Text,
  UnorderedList,
} from '@chakra-ui/react'

import InlineMessage from '~components/InlineMessage'

const COPY_KEY = 'features.adminForm.sidebar.workflow.stepLogin.publishErrors'

export const AUTHENTICATION_DRAFT_NOTICE_ID = 'authentication-publish-errors'

export interface AuthenticationDraftNoticeProps {
  id?: string
  errors: string[]
  children?: React.ReactNode
  activationRequirements?: string[]
  mb?: SpaceProps['mb']
}

/**
 * The one place that says why a form can't be opened yet. A lone activation
 * requirement shows on its own. With field errors, it leads the list.
 */
export const AuthenticationDraftNotice = ({
  activationRequirements = [],
  id = AUTHENTICATION_DRAFT_NOTICE_ID,
  errors,
  children,
  mb = '1.5rem',
}: AuthenticationDraftNoticeProps): JSX.Element | null => {
  const { t } = useTranslation()
  const items = [...activationRequirements, ...errors]
  if (!items.length) return null
  return (
    <InlineMessage id={id} variant="warning" mb={mb}>
      <Box minW={0}>
        {errors.length || items.length > 1 ? (
          <>
            <Text textStyle="subhead-1">{t(`${COPY_KEY}.title`)}</Text>
            <UnorderedList mt="0.5rem" spacing="0.25rem">
              {items.map((item) => (
                <ListItem key={item}>{item}</ListItem>
              ))}
            </UnorderedList>
          </>
        ) : (
          items[0]
        )}
        {children}
      </Box>
    </InlineMessage>
  )
}
