import { useTranslation } from 'react-i18next'
import { BiChevronDown } from 'react-icons/bi'

import { FormStatus } from 'formsg-shared/types'

import Button from '~components/Button'
import Tooltip from '~components/Tooltip'

import { FormStatusLabel } from '~features/workspace/components/WorkspaceFormRow/FormStatusLabel'

interface NavbarFormStatusProps {
  status: FormStatus
}

export const NavbarFormStatus = ({
  status,
}: NavbarFormStatusProps): JSX.Element => {
  const { t } = useTranslation()

  return (
    <Tooltip label={t('features.adminForm.navbar.formStatus.tooltip')}>
      <Button
        variant="outline"
        colorScheme="secondary"
        rightIcon={<BiChevronDown fontSize="1.25rem" />}
      >
        <FormStatusLabel status={status} />
      </Button>
    </Tooltip>
  )
}
