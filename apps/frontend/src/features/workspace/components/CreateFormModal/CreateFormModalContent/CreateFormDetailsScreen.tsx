import { BiRightArrowAlt } from 'react-icons/bi'
import { Container, ModalBody, ModalHeader, Text } from '@chakra-ui/react'

import { FormResponseMode } from 'formsg-shared/types/form/form'

import Button from '~components/Button'

import { useCreateFormWizard } from '../CreateFormWizardContext'

import { FormTitleInput } from './FormTitleInput'

const getTrackingSubmissionActionName = (
  responseModeValue: FormResponseMode,
) => {
  switch (responseModeValue) {
    case FormResponseMode.Email:
      return 'dashboard.create.create_email'
    case FormResponseMode.Encrypt:
      return 'dashboard.create.create_encrypt'
    case FormResponseMode.Multirespondent:
      return 'dashboard.create.create_multirespondent'

    default: {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const _exhaustiveCheck: never = responseModeValue
    }
  }
}

export const CreateFormDetailsScreen = (): JSX.Element => {
  const {
    formMethods,
    handleProceedFromDetails,
    isLoading,
    isFetching,
    modalHeader,
    proceedCtaLabel,
  } = useCreateFormWizard()
  const responseModeValue = formMethods.watch('responseMode')

  return (
    <>
      <ModalHeader color="secondary.700">
        <Container maxW="45rem" p={0}>
          {modalHeader}
        </Container>
      </ModalHeader>
      <ModalBody whiteSpace="pre-wrap">
        <Container maxW="45rem" p={0}>
          <FormTitleInput mb="2.5rem" />
          <Button
            rightIcon={<BiRightArrowAlt fontSize="1.5rem" />}
            type="submit"
            isLoading={isLoading}
            isDisabled={isFetching}
            onClick={handleProceedFromDetails}
            isFullWidth
            data-dd-action-name={getTrackingSubmissionActionName(
              responseModeValue,
            )}
          >
            <Text lineHeight="1.5rem">{proceedCtaLabel}</Text>
          </Button>
        </Container>
      </ModalBody>
    </>
  )
}
