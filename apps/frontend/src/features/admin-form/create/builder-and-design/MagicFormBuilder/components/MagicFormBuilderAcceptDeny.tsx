import { useTranslation } from 'react-i18next'
import { Flex, Portal, Text } from '@chakra-ui/react'

import { NextAndBackButtonGroup } from '~components/Button'
import BottomHugBox from '~components/Hug/BottomHugBox'

const MagicFormBuilderAcceptDeny = ({
  isOpen,
  onAccept,
  onDeny,
}: {
  isOpen: boolean
  onAccept: () => void
  onDeny: () => void
}) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.modals.magicFormBuilder',
  })

  return isOpen ? (
    <Portal>
      <BottomHugBox>
        <Flex direction="column" gap="1rem">
          <Text textStyle="h6">
            {t('acceptDeny.fieldsSaved')}
            <br />
            {t('acceptDeny.keepThem')}
          </Text>
          <NextAndBackButtonGroup
            handleBack={onDeny}
            handleNext={onAccept}
            nextButtonLabel={t('acceptDeny.acceptButton')}
            backButtonLabel={t('acceptDeny.denyButton')}
          />
        </Flex>
      </BottomHugBox>
    </Portal>
  ) : null
}

export default MagicFormBuilderAcceptDeny
