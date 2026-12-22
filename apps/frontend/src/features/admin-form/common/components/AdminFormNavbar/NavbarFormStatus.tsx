import { useTranslation } from 'react-i18next'
import { BiChevronDown } from 'react-icons/bi'
import {
  Box,
  Flex,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
} from '@chakra-ui/react'

import { FormStatus } from 'formsg-shared/types'

import Button from '~components/Button'
import Tooltip from '~components/Tooltip'

import { FormStatusToggle } from '~features/admin-form/settings/components/FormStatusToggle'
import { FormStatusLabel } from '~features/workspace/components/WorkspaceFormRow/FormStatusLabel'

interface NavbarFormStatusProps {
  formId: string
  status: FormStatus
  viewOnly: boolean
}

export const NavbarFormStatus = ({
  formId,
  status,
  viewOnly,
}: NavbarFormStatusProps): JSX.Element => {
  const { t } = useTranslation()

  if (viewOnly) {
    return (
      <Flex align="center" px="0.5rem">
        <FormStatusLabel status={status} />
      </Flex>
    )
  }

  return (
    // The secret key dialog lives inside the switch and takes focus, which
    // closes the popover. Keeping the content mounted keeps the dialog open.
    <Popover placement="bottom-end" isLazy lazyBehavior="keepMounted">
      {({ onClose }) => (
        <>
          {/* Box keeps the tooltip and the popover from fighting over one ref. */}
          <Tooltip label={t('features.adminForm.navbar.formStatus.tooltip')}>
            <Box>
              <PopoverTrigger>
                <Button
                  variant="outline"
                  colorScheme="secondary"
                  rightIcon={<BiChevronDown fontSize="1.25rem" />}
                >
                  <FormStatusLabel status={status} />
                </Button>
              </PopoverTrigger>
            </Box>
          </Tooltip>
          <PopoverContent w="26rem">
            <PopoverBody p="1rem">
              <FormStatusToggle
                formId={formId}
                source="Navbar"
                onNavigateToFix={onClose}
              />
            </PopoverBody>
          </PopoverContent>
        </>
      )}
    </Popover>
  )
}
