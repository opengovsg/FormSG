import { useTranslation } from 'react-i18next'
import { Box, Stack } from '@chakra-ui/react'

import { FormColorTheme, FormFieldWithId } from 'formsg-shared/types'

import Button from '~components/Button'
import { FieldContainer } from '~templates/Field/FieldContainer'

import { VerifiableFieldBase } from '~features/verifiable-fields/types'

type VerifiableFieldBuilderContainerProps = {
  schema: FormFieldWithId<VerifiableFieldBase>
  colorTheme?: FormColorTheme
  loginBadge?: string
  sourceBadge?: string
  children: React.ReactNode
}

export const VerifiableFieldBuilderContainer = ({
  schema,
  colorTheme = FormColorTheme.Blue,
  children,
  loginBadge,
  sourceBadge,
}: VerifiableFieldBuilderContainerProps): JSX.Element => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.common',
  })

  return (
    <FieldContainer
      schema={schema}
      loginBadge={loginBadge}
      sourceBadge={sourceBadge}
    >
      <Stack spacing="0.5rem" direction={{ base: 'column', md: 'row' }}>
        {children}
        <Box>
          <Button isDisabled colorScheme={`theme-${colorTheme}`}>
            {t('verify')}
          </Button>
        </Box>
      </Stack>
    </FieldContainer>
  )
}
