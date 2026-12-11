import { useLayoutEffect, useRef } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Box, Flex, Text } from '@chakra-ui/react'

import { useGrowthBookFormId } from '~contexts/GrowthbookContext'
import { fillMinHeightCss } from '~utils/fillHeightCss'
import GovtMasthead from '~components/GovtMasthead'

import FloatingToolBar from '~features/public-form/components/FloatingToolBar'
import FormEndPage from '~features/public-form/components/FormEndPage'
import FormFields from '~features/public-form/components/FormFields'
import { FormSectionsProvider } from '~features/public-form/components/FormFields/FormSectionsContext'
import { FormFooter } from '~features/public-form/components/FormFooter'
import FormInstructions from '~features/public-form/components/FormInstructions'
import { PublicFormLogo } from '~features/public-form/components/FormLogo'
import FormStartPage from '~features/public-form/components/FormStartPage'
import LanguageControl from '~features/public-form/components/LanguageControl'
import { PublicFormWrapper } from '~features/public-form/components/PublicFormWrapper'

import { PaymentPreviewNotice } from '../common/components/PreviewFormBanner/PreviewFormBanner'
import { SharedPreviewToolbar } from '../common/components/PreviewFormBanner/SharedPreviewToolbar'
import {
  returnToEmailSettings,
  useEmailPreviewSnapshot,
} from '../settings/components/ScanEmailPreviewSnapshot'

import { PreviewFormProvider } from './PreviewFormProvider'
import { SharedEmailPreview, useSharedEmailPreview } from './SharedEmailPreview'
import { withPreviewStep } from './usePreviewStep'

const PreviewShell = ({ formId }: { formId: string }) => {
  const [searchParams, setSearchParams] = useSearchParams()
  const mode = searchParams.get('mode') === 'email' ? 'email' : 'form'
  const snapshot = useEmailPreviewSnapshot(formId)
  const email = useSharedEmailPreview({
    // The toolbar lists email previews in both Form and Email mode.
    enabled: snapshot !== null,
    snapshot: snapshot?.options,
    urlSelection: searchParams.get('email'),
    snapshotSelection: snapshot?.selectedId,
  })
  const shell = useRef<HTMLDivElement>(null)
  const toolbar = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const element = toolbar.current
    if (!element) return
    // The form's own pinned header sits below this toolbar, including at different text sizes.
    const measure = () =>
      shell.current?.style.setProperty(
        '--preview-toolbar-height',
        `${element.offsetHeight}px`,
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const setMode = (next: 'form' | 'email', step?: number) => {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous)
        if (next === 'form') params.delete('mode')
        else params.set('mode', 'email')
        return step === undefined ? params : withPreviewStep(params, step)
      },
      { replace: true, preventScrollReset: true },
    )
    window.scrollTo(0, 0)
  }
  const chooseEmail = (value: string) => {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous)
        params.set('mode', 'email')
        params.set('email', value)
        return params
      },
      { replace: true, preventScrollReset: true },
    )
  }
  const editEmail = () =>
    returnToEmailSettings(formId, email.selected?.value ?? '')
  return (
    <Flex ref={shell} flexDir="column" css={fillMinHeightCss} pos="relative">
      <GovtMasthead />
      <SharedPreviewToolbar
        toolbarRef={toolbar}
        mode={mode}
        onModeChange={setMode}
        emails={snapshot === null ? [] : email.options}
        selectedEmail={email.selected?.value}
        onEmailChange={chooseEmail}
        onEditEmail={editEmail}
      />
      <Box display={mode === 'form' ? 'contents' : 'none'}>
        <PaymentPreviewNotice />
        <FormSectionsProvider>
          <PublicFormLogo />
          <FormStartPage hasStickyPreviewBanner />
          <LanguageControl />
          <PublicFormWrapper>
            <FormInstructions />
            <FormFields />
            <FloatingToolBar />
            <FormEndPage />
            <FormFooter />
          </PublicFormWrapper>
        </FormSectionsProvider>
      </Box>
      {mode === 'email' &&
        (snapshot === null ? (
          <Text role="status" px="1.5rem" py="1rem">
            Loading email preview…
          </Text>
        ) : (
          <SharedEmailPreview
            state={email}
            onEditSettings={editEmail}
            showSavedNotice={!snapshot}
          />
        ))}
    </Flex>
  )
}

export const PreviewFormPage = (): JSX.Element => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')
  useGrowthBookFormId(formId)

  return (
    <PreviewFormProvider formId={formId}>
      <PreviewShell formId={formId} />
    </PreviewFormProvider>
  )
}

export default PreviewFormPage
