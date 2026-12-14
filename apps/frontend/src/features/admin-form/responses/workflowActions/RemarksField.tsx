import { useTranslation } from 'react-i18next'
import { FormControl, FormErrorMessage } from '@chakra-ui/react'

import { MAX_WORKFLOW_REMARKS_LENGTH } from 'formsg-shared/constants'

import FormLabel from '~components/FormControl/FormLabel'
import Textarea from '~components/Textarea'

import { WORKFLOW_ACTIONS_I18N } from './i18n'

const I18N_PREFIX = `${WORKFLOW_ACTIONS_I18N}.remarks` as const

export const isRemarksTooLong = (remarks: string): boolean =>
  remarks.length > MAX_WORKFLOW_REMARKS_LENGTH

interface RemarksFieldProps {
  value: string
  onChange: (value: string) => void
  description?: string
}

export const RemarksField = ({
  value,
  onChange,
  description,
}: RemarksFieldProps): JSX.Element => {
  const { t } = useTranslation()
  const isTooLong = isRemarksTooLong(value)

  return (
    <FormControl isInvalid={isTooLong}>
      <FormLabel description={description}>
        {t(`${I18N_PREFIX}.label`)}
      </FormLabel>
      <Textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <FormErrorMessage>
        {isTooLong
          ? t(`${I18N_PREFIX}.tooLong`, { max: MAX_WORKFLOW_REMARKS_LENGTH })
          : null}
      </FormErrorMessage>
    </FormControl>
  )
}
