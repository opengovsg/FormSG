import { useCallback, useMemo, useRef, useState } from 'react'
import {
  RegisterOptions,
  useForm,
  UseFormSetError,
  UseFormSetValue,
} from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { BiUpload } from 'react-icons/bi'
import {
  FormControl,
  FormErrorMessage,
  IconButton,
  Input,
  Skeleton,
  Stack,
} from '@chakra-ui/react'

import { GUIDE_SECRET_KEY_LOSS } from '~constants/links'
import { useIsMobile } from '~hooks/useIsMobile'
import { isKeypairValid, SECRET_KEY_REGEX } from '~utils/secretKeyValidation'

import Button from '../Button'
import FormLabel from '../FormControl/FormLabel'
import Link from '../Link'

const SECRET_KEY_NAME = 'secretKey'

export type SecretKeyVerificationInputProps = {
  publicKey: string | null
  setSecretKey: (secretKey: string) => void
  isLoading: boolean
  description: string
  isButtonFullWidth: boolean
  showGuideLink: boolean
  buttonText: string
  prefillSecretKey?: string
}

interface SecretKeyFormInputs {
  [SECRET_KEY_NAME]: string
}

export const SecretKeyVerificationInput = ({
  publicKey,
  setSecretKey,
  isLoading,
  description,
  isButtonFullWidth,
  showGuideLink,
  buttonText,
  prefillSecretKey,
}: SecretKeyVerificationInputProps) => {
  const { t } = useTranslation()
  const isMobile = useIsMobile()

  const {
    formState: { errors },
    setError,
    register,
    setValue,
    handleSubmit,
  } = useForm<SecretKeyFormInputs>({
    defaultValues: { secretKey: prefillSecretKey },
  })

  const [dragging, setDragging] = useState(false)

  const fileUploadRef = useRef<HTMLInputElement | null>(null)

  const secretKeyValidationRules: RegisterOptions<
    SecretKeyFormInputs,
    'secretKey'
  > = useMemo(() => {
    return {
      required: t('components.secretKeyVerificationInput.errors.required'),
      validate: (secretKey: string) => {
        // Should not see this error message.
        if (!publicKey)
          return t(
            'components.secretKeyVerificationInput.errors.unexpectedFormMode',
          )

        const isValid = isKeypairValid(publicKey, secretKey)
        return (
          isValid ||
          t('components.secretKeyVerificationInput.errors.invalidKey')
        )
      },
    }
  }, [publicKey, t])

  const handleVerifyKeypair = handleSubmit(({ secretKey }) => {
    return setSecretKey(secretKey.trim())
  })

  const processFile = useCallback(
    (
      file: File,
      setError: UseFormSetError<SecretKeyFormInputs>,
      setValue: UseFormSetValue<SecretKeyFormInputs>,
    ) => {
      const reader = new FileReader()
      reader.onload = async (e) => {
        if (!e.target) return
        const text = e.target.result?.toString()

        if (!text || !SECRET_KEY_REGEX.test(text)) {
          return setError(
            SECRET_KEY_NAME,
            {
              type: 'invalidFile',
              message: t(
                'components.secretKeyVerificationInput.errors.invalidFile',
              ),
            },
            { shouldFocus: true },
          )
        }

        setValue(SECRET_KEY_NAME, text, { shouldValidate: true })
      }
      reader.readAsText(file)
    },
    [t],
  )

  const preventDefaults = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      preventDefaults(e)
      setDragging(false)

      const file = e.dataTransfer.files?.[0]
      if (!file) return

      processFile(file, setError, setValue)
    },
    [processFile, setError, setValue],
  )

  const handleDragEnter = (e: React.DragEvent) => {
    preventDefaults(e)
    setDragging(true)
  }

  const handleDragOver = (e: React.DragEvent) => {
    preventDefaults(e)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    preventDefaults(e)
    setDragging(false)
  }

  const handleFileSelect = useCallback(
    ({ target }: React.ChangeEvent<HTMLInputElement>) => {
      const file = target.files?.[0]
      // Reset file input so the same file selected will trigger this onChange
      // function.
      if (fileUploadRef.current) {
        fileUploadRef.current.value = ''
      }

      if (!file) return

      processFile(file, setError, setValue)
    },
    [processFile, setError, setValue],
  )

  return (
    <form onSubmit={handleVerifyKeypair} noValidate>
      {/* Hidden input field to trigger file selector, can be anywhere in the DOM */}
      <Input
        name="secretKeyFile"
        ref={fileUploadRef}
        type="file"
        accept="text/plain"
        onChange={handleFileSelect}
        display="none"
      />
      <FormControl isRequired isInvalid={!!errors.secretKey} mb="1rem">
        <FormLabel description={description}>
          {t('components.secretKeyVerificationInput.label')}
        </FormLabel>
        <Stack direction="row" spacing="0.5rem">
          <Skeleton isLoaded={!isLoading} w="100%">
            <Input
              data-testid="secretKey"
              type="password"
              isDisabled={isLoading}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              placeholder={
                dragging
                  ? t('components.secretKeyVerificationInput.dropzone.active')
                  : t('components.secretKeyVerificationInput.dropzone.idle')
              }
              {...register(SECRET_KEY_NAME, secretKeyValidationRules)}
            />
          </Skeleton>
          <Skeleton isLoaded={!isLoading}>
            <IconButton
              isDisabled={isLoading}
              variant="outline"
              aria-label={t(
                'components.secretKeyVerificationInput.uploadAriaLabel',
              )}
              icon={<BiUpload />}
              onClick={() => fileUploadRef.current?.click()}
            />
          </Skeleton>
        </Stack>
        <FormErrorMessage>{errors.secretKey?.message}</FormErrorMessage>
      </FormControl>
      <Stack
        spacing={{ base: '1.5rem', md: '2rem' }}
        align="center"
        direction={{ base: 'column', md: 'row' }}
        mt="2rem"
      >
        <Button
          isFullWidth={isMobile || isButtonFullWidth}
          isDisabled={isLoading}
          type="submit"
        >
          {buttonText}
        </Button>
        {showGuideLink && (
          <Link variant="standalone" isExternal href={GUIDE_SECRET_KEY_LOSS}>
            {t('components.secretKeyVerificationInput.guideLink')}
          </Link>
        )}
      </Stack>
    </form>
  )
}
