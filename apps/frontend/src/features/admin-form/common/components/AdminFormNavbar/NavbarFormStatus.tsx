import { useTranslation } from 'react-i18next'
import {
  Box,
  Flex,
  Icon,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
} from '@chakra-ui/react'

import { FormStatus } from 'formsg-shared/types'

import { BxsChevronDown } from '~assets/icons/BxsChevronDown'
import { BxsChevronUp } from '~assets/icons/BxsChevronUp'
import Badge from '~components/Badge'
import Button from '~components/Button'
import Tooltip from '~components/Tooltip'

import { FormStatusToggle } from '~features/admin-form/settings/components/FormStatusToggle'

interface NavbarFormStatusProps {
  formId: string
  status: FormStatus
  viewOnly: boolean
}

const FormStatusBadge = ({ status }: { status: FormStatus }) => {
  const { t } = useTranslation()
  const isOpen = status === FormStatus.Public
  return (
    <Badge variant="subtle" colorScheme={isOpen ? 'success' : 'neutral'}>
      {t(`features.common.formStatus.${isOpen ? 'open' : 'closed'}`)}
    </Badge>
  )
}

export const NavbarFormStatus = ({
  formId,
  status,
  viewOnly,
}: NavbarFormStatusProps): JSX.Element => {
  const { t } = useTranslation()

  if (viewOnly) {
    return (
      <Flex align="center">
        <FormStatusBadge status={status} />
      </Flex>
    )
  }

  return (
    // The secret key dialog lives inside the switch and takes focus, which
    // closes the popover. Keeping the content mounted keeps the dialog open.
    <Popover placement="bottom-end" isLazy lazyBehavior="keepMounted">
      {({ isOpen, onClose }) => (
        <>
          {/* Box keeps the tooltip and the popover from fighting over one ref. */}
          <Tooltip label={t('features.adminForm.navbar.formStatus.tooltip')}>
            <Box>
              <PopoverTrigger>
                <Button
                  variant="clear"
                  colorScheme="secondary"
                  px="0.5rem"
                  iconSpacing="0.25rem"
                  isActive={isOpen}
                  rightIcon={
                    <Icon
                      as={isOpen ? BxsChevronUp : BxsChevronDown}
                      fontSize="1.25rem"
                    />
                  }
                >
                  <FormStatusBadge status={status} />
                </Button>
              </PopoverTrigger>
            </Box>
          </Tooltip>
          <PopoverContent w="26rem" bg="white">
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
