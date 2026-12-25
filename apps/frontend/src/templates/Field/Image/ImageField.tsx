import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Image, Skeleton, useBreakpointValue } from '@chakra-ui/react'

import { Language } from 'formsg-shared/types'

import { useMdComponents } from '~hooks/useMdComponents'
import { getValueInSelectedLanguage } from '~utils/multiLanguage'
import { MarkdownText } from '~components/MarkdownText'

import { BaseFieldProps } from '../FieldContainer'
import { ImageFieldSchema } from '../types'

import { InvalidImage } from './InvalidImage'

export interface ImageFieldProps extends BaseFieldProps {
  schema: ImageFieldSchema
}

/**
 * @precondition Must have a parent `react-hook-form#FormProvider` component.
 */
export const ImageField = ({ schema }: ImageFieldProps): JSX.Element => {
  const { i18n, t } = useTranslation()
  const [fallbackType, setFallbackType] = useState<'loading' | 'error'>(
    'loading',
  )
  const responsiveTextStyle = useBreakpointValue({
    base: 'caption-2',
    md: 'body-2',
  })

  const mdComponents = useMdComponents({
    styles: {
      text: {
        color: 'secondary.700',
        textStyle: responsiveTextStyle,
      },
    },
  })

  // Reset fallback type to `loading` whenever url changes.
  useEffect(() => {
    if (schema.url) {
      setFallbackType('loading')
    }
  }, [schema.url])

  const fallback = useMemo(() => {
    if (!schema.url) {
      return (
        <InvalidImage message={t('features.common.errors.image.notProvided')} />
      )
    }
    if (fallbackType === 'error') {
      return (
        <InvalidImage
          message={t(
            'features.publicForm.components.fields.image.notDisplayed',
          )}
        />
      )
    }
    return <Skeleton height="10rem" />
  }, [fallbackType, schema.url, t])

  const description = getValueInSelectedLanguage({
    defaultValue: schema.description,
    translations: schema.descriptionTranslations ?? [],
    selectedLanguage: i18n.language as Language,
  })

  return (
    <Box>
      <Image
        src={schema.url}
        alt={description}
        fallback={fallback}
        onError={() => setFallbackType('error')}
      />
      {description ? (
        <Box mt={{ base: '0.5rem', md: '1rem' }}>
          <MarkdownText multilineBreaks components={mdComponents}>
            {description}
          </MarkdownText>
        </Box>
      ) : null}
    </Box>
  )
}
