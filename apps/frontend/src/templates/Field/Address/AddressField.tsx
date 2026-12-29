import { useEffect, useState } from 'react'
import { Controller, useFormContext, useFormState } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Box, Flex, FormControl, Stack } from '@chakra-ui/react'

import { FormColorTheme } from 'formsg-shared/types'
import { validatePostalCode } from 'formsg-shared/utils/address-validation'

import {
  useBlockNumberValidationRules,
  useLevelNumberValidationRules,
  usePostalCodeValidationRules,
  useStreetNameValidationRules,
  useUnitNumberValidationRules,
} from '~utils/fieldValidation'
import Button from '~components/Button'
import FormErrorMessage from '~components/FormControl/FormErrorMessage'
import FormLabel from '~components/FormControl/FormLabel'
import Input from '~components/Input'

import { verifyAddress } from '../../../services/OneMapService'
import { BaseFieldProps } from '../FieldContainer'
import { AddressCompoundFieldInput, AddressCompoundFieldSchema } from '../types'

export interface AddressCompoundFieldProps extends BaseFieldProps {
  schema: AddressCompoundFieldSchema
  disableRequiredValidation?: boolean
}

export const AddressCompoundField = ({
  schema,
  disableRequiredValidation,
  isHighContrast,
  colorTheme = FormColorTheme.Blue,
}: AddressCompoundFieldProps): JSX.Element => {
  const formContext = useFormContext<AddressCompoundFieldInput>()
  const { getValues, setValue, trigger, setError, watch } = formContext
  const { isSubmitting, isValid, errors } =
    useFormState<AddressCompoundFieldInput>({
      name: schema._id,
    })
  const addressSubFieldErrors = errors?.[schema._id]?.addressSubFields

  const postalCodeValidationRules = usePostalCodeValidationRules(
    schema,
    disableRequiredValidation,
  )

  const blockNumberValidationRules = useBlockNumberValidationRules(
    schema,
    disableRequiredValidation,
  )

  const streetNameValidationRules = useStreetNameValidationRules(
    schema,
    disableRequiredValidation,
  )

  const { t } = useTranslation('translation', {
    keyPrefix: 'utils.fieldValidation',
  })
  const { t: tAddress } = useTranslation()

  const unitNumber = watch(`${schema._id}.addressSubFields.unitNumber`)
  const levelNumber = watch(`${schema._id}.addressSubFields.levelNumber`)

  const levelNumberValidationRules = useLevelNumberValidationRules(
    schema,
    getValues,
  )

  const unitNumberValidationRules = useUnitNumberValidationRules(
    schema,
    getValues,
  )

  useEffect(() => {
    if (unitNumber && levelNumber) {
      trigger(`${schema._id}.addressSubFields.levelNumber`)
      trigger(`${schema._id}.addressSubFields.unitNumber`)
    }
    if (!unitNumber && !levelNumber) {
      trigger(`${schema._id}.addressSubFields.levelNumber`)
      trigger(`${schema._id}.addressSubFields.unitNumber`)
    }
  }, [unitNumber, levelNumber, trigger, schema])

  const [isButtonDisabled, setIsButtonDisabled] = useState(schema.disabled)

  const handleVerifyAddress = async () => {
    setIsButtonDisabled(true)

    const postalCode = getValues(`${schema._id}.addressSubFields.postalCode`)

    if (validatePostalCode(postalCode) !== true) {
      await trigger(['postalCode'])
    } else {
      // Call the service to verify the address
      const result = await verifyAddress(postalCode)

      if (result.success) {
        setValue(
          `${schema._id}.addressSubFields.blockNumber`,
          result.data.blockNumber,
        )
        setValue(
          `${schema._id}.addressSubFields.streetName`,
          result.data.streetName,
        )
        await trigger([
          `${schema._id}.addressSubFields.blockNumber`,
          `${schema._id}.addressSubFields.streetName`,
        ]) // clear errors if first verification failed
      } else {
        const message = result.isUnavailable
          ? t('postalCodeLookupUnavailable')
          : t('validPostalCodeNoAddress')
        setError(`${schema._id}.addressSubFields.blockNumber`, {
          type: 'manual',
          message,
        })
        setError(`${schema._id}.addressSubFields.streetName`, {
          type: 'manual',
          message,
        })
        setValue(`${schema._id}.addressSubFields.blockNumber`, '') // reset values if verification failure
        setValue(`${schema._id}.addressSubFields.streetName`, '')
        await trigger([`${schema._id}.addressSubFields.postalCode`]) // show postalCode error upon verification failure
      }
    }

    // disable verify address button to handle throttling
    setTimeout(() => {
      setIsButtonDisabled(false)
    }, 2000)
  }

  return (
    <Box>
      <FormLabel
        isRequired={schema.required}
        questionNumber={
          schema.questionNumber ? `${schema.questionNumber}.` : undefined
        }
        description={schema.description}
        isHighContrast={isHighContrast}
      >
        {schema.title}
      </FormLabel>
      {/** Postal Code */}
      <FormControl
        isRequired={schema.required}
        isDisabled={schema.disabled}
        isReadOnly={isValid && isSubmitting}
        id={`${schema._id}-postalCode`}
        isInvalid={!!addressSubFieldErrors?.postalCode}
      >
        <FormLabel isRequired isHighContrast={isHighContrast}>
          {tAddress(
            'features.publicForm.components.fields.address.postalCodeLabel',
          )}
        </FormLabel>
        <Controller
          name={`${schema._id}.addressSubFields.postalCode`}
          control={formContext.control}
          defaultValue=""
          rules={postalCodeValidationRules}
          render={({ field }) => {
            return (
              <Stack direction="column" gap={0.5} marginBottom="1.5rem">
                <Flex
                  direction="row"
                  gap={2}
                  justify="space-between"
                  width="100%"
                >
                  <Input
                    {...field}
                    aria-label={tAddress(
                      'features.publicForm.components.fields.address.ariaLabelPostalCode',
                      { questionNumber: schema.questionNumber },
                    )}
                    placeholder={
                      schema.disabled
                        ? undefined
                        : tAddress(
                            'features.publicForm.components.fields.address.postalCodePlaceholder',
                          )
                    }
                    isHighContrast={isHighContrast}
                  />
                  {schema.disabled ? null : (
                    <Button
                      colorScheme={`theme-${colorTheme}`}
                      onClick={handleVerifyAddress}
                      isLoading={isSubmitting}
                      isDisabled={isButtonDisabled}
                    >
                      {tAddress(
                        'features.publicForm.components.fields.address.findAddressButton',
                      )}
                    </Button>
                  )}
                </Flex>
                <FormErrorMessage>
                  {addressSubFieldErrors?.postalCode?.message}
                </FormErrorMessage>
              </Stack>
            )
          }}
        />
      </FormControl>
      {/** Block Number */}
      <FormControl
        isRequired={schema.required}
        isDisabled={schema.disabled}
        isReadOnly={isValid && isSubmitting}
        id={`${schema._id}-blockNumber`}
        isInvalid={!!addressSubFieldErrors?.blockNumber}
      >
        <FormLabel isRequired isHighContrast>
          {tAddress(
            'features.publicForm.components.fields.address.blockNumberLabel',
          )}
        </FormLabel>
        <Controller
          name={`${schema._id}.addressSubFields.blockNumber`}
          control={formContext.control}
          defaultValue=""
          rules={blockNumberValidationRules}
          render={({ field }) => (
            <Stack direction="column" gap={0.5} marginBottom="1.5rem">
              <Input
                {...field}
                aria-label={tAddress(
                  'features.publicForm.components.fields.address.ariaLabelBlockNumber',
                  { questionNumber: schema.questionNumber },
                )}
                placeholder={
                  schema.disabled
                    ? undefined
                    : tAddress(
                        'features.publicForm.components.fields.address.blockNumberPlaceholder',
                      )
                }
                isHighContrast={isHighContrast}
              />
              <FormErrorMessage>
                {addressSubFieldErrors?.blockNumber?.message}
              </FormErrorMessage>
            </Stack>
          )}
        />
      </FormControl>
      {/** Street Name */}
      <FormControl
        id={`${schema._id}-streetName`}
        isRequired={schema.required}
        isDisabled={schema.disabled}
        isReadOnly={isValid && isSubmitting}
        isInvalid={!!addressSubFieldErrors?.streetName}
      >
        <FormLabel isRequired isHighContrast={isHighContrast}>
          {tAddress(
            'features.publicForm.components.fields.address.streetNameLabel',
          )}
        </FormLabel>
        <Controller
          name={`${schema._id}.addressSubFields.streetName`}
          control={formContext.control}
          defaultValue=""
          rules={streetNameValidationRules}
          render={({ field }) => (
            <Box marginBottom="1.5rem">
              <Input
                {...field}
                aria-label={tAddress(
                  'features.publicForm.components.fields.address.ariaLabelStreetName',
                  { questionNumber: schema.questionNumber },
                )}
                placeholder={
                  schema.disabled
                    ? undefined
                    : tAddress(
                        'features.publicForm.components.fields.address.streetNamePlaceholder',
                      )
                }
                onInput={(e: React.FormEvent<HTMLInputElement>) => {
                  const value = e.currentTarget.value
                  e.currentTarget.value = value.replace(/,/g, '') // Prevent commas
                }}
                isHighContrast={isHighContrast}
              />
              <FormErrorMessage>
                {addressSubFieldErrors?.streetName?.message}
              </FormErrorMessage>
            </Box>
          )}
        />
      </FormControl>
      {/** Building name */}
      <FormControl
        id={`${schema._id}-buildingName`}
        isRequired={false} // buildingName will always be optional
        isDisabled={schema.disabled}
        isReadOnly={isValid && isSubmitting}
        isInvalid={!!addressSubFieldErrors?.buildingName}
      >
        <FormLabel isHighContrast={isHighContrast}>
          {tAddress(
            'features.publicForm.components.fields.address.buildingNameLabel',
          )}
        </FormLabel>
        <Controller
          name={`${schema._id}.addressSubFields.buildingName`}
          control={formContext.control}
          defaultValue=""
          render={({ field }) => (
            <Box marginBottom="1.5rem">
              <Input
                {...field}
                aria-label={tAddress(
                  'features.publicForm.components.fields.address.ariaLabelBuildingName',
                  { questionNumber: schema.questionNumber },
                )}
                isHighContrast={isHighContrast}
                onInput={(e: React.FormEvent<HTMLInputElement>) => {
                  const value = e.currentTarget.value
                  e.currentTarget.value = value.replace(/,/g, '') // Prevent commas in field input
                }}
              />
            </Box>
          )}
        />
      </FormControl>
      {/** Unit Number & Level Number */}
      <FormLabel isHighContrast={isHighContrast}>
        {tAddress(
          'features.publicForm.components.fields.address.unitNumberLabel',
        )}
      </FormLabel>
      <Flex direction="row" gap={2} width="100%">
        <FormControl
          id={`${schema._id}-levelNumber`}
          isRequired={false} // levelNumber will always be optional
          isDisabled={schema.disabled}
          isReadOnly={isValid && isSubmitting}
          isInvalid={!!addressSubFieldErrors?.levelNumber}
        >
          <Controller
            name={`${schema._id}.addressSubFields.levelNumber`}
            control={formContext.control}
            defaultValue=""
            rules={levelNumberValidationRules}
            render={({ field }) => (
              <Stack direction="column" gap={0.5}>
                <Input
                  {...field}
                  aria-label={tAddress(
                    'features.publicForm.components.fields.address.ariaLabelLevelNumber',
                    { questionNumber: schema.questionNumber },
                  )}
                  placeholder={
                    schema.disabled
                      ? undefined
                      : tAddress(
                          'features.publicForm.components.fields.address.levelNumberPlaceholder',
                        )
                  }
                  isHighContrast={isHighContrast}
                />
                <FormErrorMessage>
                  {addressSubFieldErrors?.levelNumber?.message}
                </FormErrorMessage>
              </Stack>
            )}
          />
        </FormControl>
        <FormControl
          id={`${schema._id}-unitNumber`}
          isRequired={false} // unitNumber will always be optional
          isDisabled={schema.disabled}
          isReadOnly={isValid && isSubmitting}
          isInvalid={!!addressSubFieldErrors?.unitNumber}
        >
          <Controller
            name={`${schema._id}.addressSubFields.unitNumber`}
            control={formContext.control}
            defaultValue=""
            rules={unitNumberValidationRules}
            render={({ field }) => (
              <Stack direction="column" gap={0.5}>
                <Input
                  {...field}
                  aria-label={tAddress(
                    'features.publicForm.components.fields.address.ariaLabelUnitNumber',
                    { questionNumber: schema.questionNumber },
                  )}
                  placeholder={
                    schema.disabled
                      ? undefined
                      : tAddress(
                          'features.publicForm.components.fields.address.unitNumberLabel',
                        )
                  }
                  isHighContrast={isHighContrast}
                />
                <FormErrorMessage>
                  {addressSubFieldErrors?.unitNumber?.message}
                </FormErrorMessage>
              </Stack>
            )}
          />
        </FormControl>
      </Flex>
    </Box>
  )
}
