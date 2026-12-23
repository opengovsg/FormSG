import { useState } from 'react'
import {
  Control,
  Controller,
  FieldErrors,
  useForm,
  UseFormClearErrors,
  UseFormRegister,
  UseFormSetError,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { BiSolidMagicWand } from 'react-icons/bi'
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  HStack,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Textarea,
} from '@chakra-ui/react'

import {
  MFB_TEXT_PROMPT_MAX_CHAR,
  MFB_VISION_MAX_IMAGES_COUNT,
} from 'formsg-shared/constants'

import { NextAndBackButtonGroup } from '~components/Button'
import Attachment from '~components/Field/Attachment'

import { pdfBinaryToImageDataUrls } from '../utils'

const PromptSelectorBar = ({
  promptIdeas,
  onClick,
}: {
  promptIdeas: {
    label: string
    prompt: string
  }[]
  onClick: (prompt: string) => void
}) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.modals.magicFormBuilder',
  })
  return (
    <Flex direction="column">
      <Text textStyle="subhead-1">{t('promptModal.inspiration')}</Text>
      <HStack
        display="flex"
        justifyContent="space-between"
        overflowX="auto"
        gap="0.25rem"
        mt="0.75rem"
      >
        {promptIdeas.map((idea) => (
          <Button
            key={idea.label}
            variant="clear"
            size="xs"
            borderRadius="4px"
            backgroundColor="primary.100"
            _focus={{
              backgroundColor: 'primary.200',
              textColor: 'primary.600',
            }}
            _hover={{
              backgroundColor: 'primary.200',
            }}
            onClick={() => {
              onClick(idea.prompt)
            }}
          >
            {idea.label}
          </Button>
        ))}
      </HStack>
    </Flex>
  )
}

export interface TextPromptInputs {
  prompt: string
}

const TextPromptModalBodyContent = ({
  register,
  setValue,
  errors,
  watch,
}: {
  register: UseFormRegister<TextPromptInputs>
  setValue: UseFormSetValue<TextPromptInputs>
  errors: FieldErrors<TextPromptInputs>
  watch: UseFormWatch<TextPromptInputs>
}) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.modals.magicFormBuilder',
  })
  const promptValue = watch('prompt')
  const promptLength = promptValue?.length ?? 0
  return (
    <>
      <FormControl isInvalid={!!errors.prompt?.message}>
        <FormLabel textStyle="subhead-1">
          {t('promptModal.textLabel')}
        </FormLabel>
        <Textarea
          minH="9rem"
          borderRadius="4px"
          placeholder={t('promptModal.textPlaceholder')}
          {...register('prompt', {
            required: t('promptRequiredError'),
            maxLength: {
              value: MFB_TEXT_PROMPT_MAX_CHAR,
              message: t('promptMaxLengthError', {
                maxLength: MFB_TEXT_PROMPT_MAX_CHAR,
                currentLength: promptLength,
              }),
            },
          })}
        />
        <FormErrorMessage>{errors.prompt?.message}</FormErrorMessage>
        {!errors.prompt?.message && promptLength > 0 ? (
          <FormHelperText>
            {`(${promptLength}/${MFB_TEXT_PROMPT_MAX_CHAR})`}
          </FormHelperText>
        ) : undefined}
      </FormControl>
      <Box mt="1rem">
        <PromptSelectorBar
          promptIdeas={[
            {
              label: t('promptModal.textIdeas.employeeSatisfaction.label'),
              prompt: t('promptModal.textIdeas.employeeSatisfaction.prompt'),
            },
            {
              label: t('promptModal.textIdeas.eventRegistration.label'),
              prompt: t('promptModal.textIdeas.eventRegistration.prompt'),
            },
            {
              label: t('promptModal.textIdeas.grantApplications.label'),
              prompt: t('promptModal.textIdeas.grantApplications.prompt'),
            },
            {
              label: t('promptModal.textIdeas.feedbackCollection.label'),
              prompt: t('promptModal.textIdeas.feedbackCollection.prompt'),
            },
          ]}
          onClick={(prompt) => {
            setValue('prompt', prompt, { shouldValidate: true })
          }}
        />
      </Box>
    </>
  )
}

export interface VisionPromptInputs {
  attachment: File
}

const VisionPromptModalBodyContent = ({
  control,
  errors,
  clearErrors,
  setError,
  isVisionPromptSubmitLoading,
}: {
  control: Control<VisionPromptInputs>
  errors: FieldErrors<VisionPromptInputs>
  clearErrors: UseFormClearErrors<VisionPromptInputs>
  setError: UseFormSetError<VisionPromptInputs>
  isVisionPromptSubmitLoading: boolean
}) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.modals.magicFormBuilder',
  })
  return (
    <>
      <FormControl isInvalid={!!errors.attachment?.message}>
        <FormLabel textStyle="subhead-1">{t('promptModal.pdfLabel')}</FormLabel>
        <Controller
          name="attachment"
          control={control}
          rules={{ required: t('promptModal.pdfRequired') }}
          render={({ field: { onChange, ...rest } }) => (
            <Attachment
              {...rest}
              onChange={(event) => {
                clearErrors('attachment')
                onChange(event)
              }}
              accept=".pdf"
              showFileSize
              fileConstraintsText={t('promptModal.fileConstraintsText', {
                maxPages: MFB_VISION_MAX_IMAGES_COUNT,
              })}
              showRemove
              isRemoveDisabled={isVisionPromptSubmitLoading}
              onError={(message) => setError('attachment', { message })}
            />
          )}
        />
        <FormErrorMessage>{errors.attachment?.message}</FormErrorMessage>
      </FormControl>
    </>
  )
}

enum PROMPT_TYPE {
  TEXT,
  VISION,
}

const MagicFormBuilderCreateFormPrompt = ({
  onTextPromptSubmit,
  isTextPromptSubmitLoading,
  onVisionPromptSubmit,
  isVisionPromptSubmitLoading,
  onCancel,
}: {
  onTextPromptSubmit: MagicFormBuilderPromptModalProps['onTextPromptSubmit']
  isTextPromptSubmitLoading: MagicFormBuilderPromptModalProps['isTextPromptSubmitLoading']
  onVisionPromptSubmit: MagicFormBuilderPromptModalProps['onVisionPromptSubmit']
  isVisionPromptSubmitLoading: MagicFormBuilderPromptModalProps['isVisionPromptSubmitLoading']
  onCancel: () => void
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TextPromptInputs>({
    mode: 'onChange',
  })
  const {
    control: visionControl,
    formState: { errors: visionErrors },
    clearErrors: clearVisionErrors,
    setError: setVisionError,
    handleSubmit: handleVisionSubmit,
  } = useForm<VisionPromptInputs>()

  const [selectedTab, setSelectedTab] = useState<PROMPT_TYPE>(
    isVisionPromptSubmitLoading ? PROMPT_TYPE.VISION : PROMPT_TYPE.TEXT,
  )

  const { t } = useTranslation('translation', {
    keyPrefix: 'features.adminForm.modals.magicFormBuilder',
  })

  return (
    <>
      <ModalHeader display="flex" alignItems="center">
        <Text textStyle="h2">{t('promptModal.header')}</Text>
      </ModalHeader>
      <ModalBody>
        <Tabs isFitted index={selectedTab} onChange={setSelectedTab}>
          <TabList px="2px" mb="1rem">
            <Tab
              isDisabled={isVisionPromptSubmitLoading}
              value={PROMPT_TYPE.TEXT}
            >
              {t('promptModal.tabText')}
            </Tab>
            <Tab
              isDisabled={isTextPromptSubmitLoading}
              value={PROMPT_TYPE.VISION}
            >
              {t('promptModal.tabPdf')}
            </Tab>
          </TabList>
          <TabPanels>
            <TabPanel>
              <TextPromptModalBodyContent
                register={register}
                setValue={setValue}
                errors={errors}
                watch={watch}
              />
            </TabPanel>
            <TabPanel>
              <VisionPromptModalBodyContent
                control={visionControl}
                errors={visionErrors}
                clearErrors={clearVisionErrors}
                setError={setVisionError}
                isVisionPromptSubmitLoading={isVisionPromptSubmitLoading}
              />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </ModalBody>
      <ModalFooter justifyContent="flex-end">
        <NextAndBackButtonGroup
          nextButtonIcon={<BiSolidMagicWand fontSize="1.5rem" />}
          handleNext={
            selectedTab === PROMPT_TYPE.TEXT
              ? handleSubmit(({ prompt }) => {
                  onTextPromptSubmit(prompt)
                })
              : handleVisionSubmit(async ({ attachment }) => {
                  try {
                    const pdfData = await attachment.arrayBuffer()
                    const imageDataUrls =
                      await pdfBinaryToImageDataUrls(pdfData)

                    if (imageDataUrls.length > MFB_VISION_MAX_IMAGES_COUNT) {
                      setVisionError('attachment', {
                        type: 'manual',
                        message: t('promptModal.pdfTooManyPages', {
                          maxPages: MFB_VISION_MAX_IMAGES_COUNT,
                        }),
                      })
                      return
                    }
                    onVisionPromptSubmit(imageDataUrls)
                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  } catch (error) {
                    setVisionError('attachment', {
                      type: 'manual',
                      message: t('promptModal.pdfConversionFailed'),
                    })
                  }
                })
          }
          isNextLoading={
            isTextPromptSubmitLoading || isVisionPromptSubmitLoading
          }
          isBackDisabled={
            isTextPromptSubmitLoading || isVisionPromptSubmitLoading
          }
          handleBack={onCancel}
          nextButtonLabel={t('promptModal.createButton')}
          backButtonLabel={t('promptModal.cancelButton')}
        />
      </ModalFooter>
    </>
  )
}

interface MagicFormBuilderPromptModalProps {
  isOpen: boolean
  onTextPromptSubmit: (textPrompt: string) => void
  isTextPromptSubmitLoading: boolean
  onVisionPromptSubmit: (imageDataUrls: string[]) => void
  isVisionPromptSubmitLoading: boolean
  onClose: () => void
}

const MagicFormBuilderPromptModal = ({
  isOpen,
  onTextPromptSubmit,
  isTextPromptSubmitLoading,
  onVisionPromptSubmit,
  isVisionPromptSubmitLoading,
  onClose,
}: MagicFormBuilderPromptModalProps): JSX.Element => {
  const isLoading = isTextPromptSubmitLoading || isVisionPromptSubmitLoading

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      closeOnOverlayClick={!isLoading}
      closeOnEsc={!isLoading}
    >
      <ModalOverlay />
      <ModalContent>
        <>{!isLoading ? <ModalCloseButton /> : null}</>
        <MagicFormBuilderCreateFormPrompt
          onTextPromptSubmit={onTextPromptSubmit}
          isTextPromptSubmitLoading={isTextPromptSubmitLoading}
          onVisionPromptSubmit={onVisionPromptSubmit}
          isVisionPromptSubmitLoading={isVisionPromptSubmitLoading}
          onCancel={onClose}
        />
      </ModalContent>
    </Modal>
  )
}

export default MagicFormBuilderPromptModal
