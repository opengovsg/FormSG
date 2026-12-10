import { ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { useTranslation } from 'react-i18next'
import { BiLinkExternal } from 'react-icons/bi'
import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react'
import { useFeatureIsOn } from '@growthbook/growthbook-react'

import { featureFlags } from 'formsg-shared/constants'
import { DEFAULT_RESPONDENT_COPY_EMAIL } from 'formsg-shared/constants/mail'
import { centsToDollars } from 'formsg-shared/utils/payments'

import formLogo from '~assets/svgs/brand/brand-hort-colour.svg?raw'
import IconButton from '~components/IconButton'
import InlineMessage from '~components/InlineMessage'
import Tooltip from '~components/Tooltip'

import {
  EmailTemplate,
  WorkflowOutcome,
} from '../../../../../../backend/src/app/views/templates/EmailTemplate'
import type { EmailMessageProps } from '../../preview/emailPreviewCatalog'

import { ScanEmailPreviewLegacy } from './ScanEmailPreviewLegacy'

const responseId = '6b0e348488d90db0b7ac658e'
const previewLogo =
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(formLogo)
const timestamp = 'Thu, 03 Dec 2026 10:00:00 AM'
const exampleAnswers = [
  { question: 'Example question', answer: 'Example answer' },
]

type ScanEmailPreviewProps = EmailMessageProps & {
  selector?: ReactNode
  onOpen: () => boolean
  acknowledgementOff?: boolean
}

export function EmailMessagePreview({
  kind,
  formTitle,
  formId,
  isEmailJsonDisabled,
  recipientLabel,
  senderName,
  subject,
  body,
  agencyName,
  includeSummary,
  outcome = 'approved',
  isApproval,
  isWorkflow,
  isMrf,
  isEmailMode,
  hasStatusTracker,
  fixedAmountCents,
  fullPage = false,
}: EmailMessageProps & { fullPage?: boolean }) {
  const { t } = useTranslation()
  const observer = useRef<ResizeObserver>()
  useEffect(() => () => observer.current?.disconnect(), [])
  const standardised = useFeatureIsOn(featureFlags.standardisedEmailTemplate)
  const canDisableEmailJson = useFeatureIsOn(
    featureFlags.settingsIntegrationsJson,
  )
  const includeFormIdInJson = useFeatureIsOn(featureFlags.formIdJson)
  // Match sendMrfOutcomeEmails, including the admin notification on a
  // no-step MRF. Confirmation and receipt emails use separate mail paths.
  const includeWorkflowJson =
    kind === 'completion' &&
    (isMrf || isWorkflow) &&
    !(canDisableEmailJson && isEmailJsonDisabled)
  const confirmation = kind === 'confirmation'
  const receipt = kind === 'payment'
  const workflowOutcome =
    kind === 'completion' && isApproval
      ? outcome === 'not-approved'
        ? WorkflowOutcome.NOT_APPROVED
        : WorkflowOutcome.APPROVED
      : undefined
  const branded =
    receipt || isMrf || isWorkflow || (!isEmailMode && standardised)
  const content =
    body ||
    DEFAULT_RESPONDENT_COPY_EMAIL.content.replace(
      '{agencyName}',
      agencyName || 'Example agency',
    )
  const from = confirmation
    ? senderName || agencyName || 'Example agency'
    : 'FormSG'

  let previewSubject: string
  if (confirmation) {
    previewSubject =
      subject ||
      DEFAULT_RESPONDENT_COPY_EMAIL.subject.replace('{formTitle}', formTitle) +
        (branded ? ' (' + responseId + ')' : '')
  } else if (receipt) {
    previewSubject = 'Your payment on FormSG was successful'
  } else if (branded) {
    previewSubject =
      (workflowOutcome ?? 'Response received') +
      ' - ' +
      formTitle +
      ' (' +
      responseId +
      ')'
  } else {
    previewSubject = 'formsg-auto: ' + formTitle + ' (#' + responseId + ')'
  }

  const documentHtml = useMemo(() => {
    const markup = branded ? (
      <EmailTemplate
        formTitle={formTitle}
        responseId={responseId}
        timestamp={receipt ? undefined : timestamp}
        emailBody={confirmation ? content : undefined}
        emailTitle={
          receipt
            ? 'Your payment on ' + formTitle + ' has been received'
            : undefined
        }
        outcome={workflowOutcome}
        formQuestionAnswers={
          !receipt && (!confirmation || includeSummary)
            ? exampleAnswers
            : undefined
        }
        responseJson={
          includeWorkflowJson
            ? JSON.stringify([
                ...(includeFormIdInJson && formId
                  ? [{ question: 'Form ID', answer: formId }]
                  : []),
                { question: 'Response ID', answer: responseId },
                { question: 'Timestamp', answer: timestamp },
                ...exampleAnswers,
              ])
            : undefined
        }
        paymentAmount={
          receipt ? 'S$' + centsToDollars(fixedAmountCents ?? 2500) : undefined
        }
        paymentUrl={
          receipt ? 'https://form.gov.sg/example/proof-of-payment' : undefined
        }
        statusTrackerUrl={
          confirmation && hasStatusTracker
            ? 'https://form.gov.sg/example/status/' + responseId
            : undefined
        }
      />
    ) : (
      <ScanEmailPreviewLegacy
        confirmation={confirmation}
        formTitle={formTitle}
        body={content}
        responseId={responseId}
        timestamp={timestamp}
        includeSummary={!!includeSummary}
      />
    )
    // The delivered email is its own HTML document. Isolate it from Chakra's
    // reset and make the sample links inert while retaining their email styles.
    const doc = new DOMParser().parseFromString(
      renderToStaticMarkup(markup),
      'text/html',
    )
    doc.documentElement.lang = 'en'
    const policy = doc.createElement('meta')
    policy.httpEquiv = 'Content-Security-Policy'
    policy.content =
      "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"
    doc.head.prepend(policy)
    doc.querySelectorAll('a').forEach((link) => link.removeAttribute('href'))
    doc
      .querySelectorAll('img')
      .forEach((img) => img.setAttribute('src', previewLogo))
    // Keep the template's original body spacing inside the message.
    const message = doc.createElement('main')
    message.style.margin = doc.body.style.margin || '8px'
    message.style.display = 'flow-root'
    message.append(...Array.from(doc.body.childNodes))
    doc.body.style.margin = '0'
    // Include the email template's bottom margin in its measured page height.
    doc.body.style.display = 'flow-root'
    doc.body.append(message)
    return '<!doctype html>' + doc.documentElement.outerHTML
  }, [
    branded,
    confirmation,
    content,
    formTitle,
    hasStatusTracker,
    includeSummary,
    workflowOutcome,
    receipt,
    fixedAmountCents,
    includeWorkflowJson,
    includeFormIdInJson,
    formId,
  ])

  // The tab opens before the PDF is ready, or browsers block it as a pop-up.
  const [preparingPdf, setPreparingPdf] = useState(false)
  const [pdfError, setPdfError] = useState<'blocked' | 'failed'>()
  const attachesPdf = confirmation && includeSummary
  const openSamplePdf = async () => {
    const tab = window.open('', '_blank')
    if (!tab) {
      setPdfError('blocked')
      return
    }
    setPdfError(undefined)
    setPreparingPdf(true)
    try {
      const { generateResponsePdfBlob } =
        await import('../../responses/IndividualResponsePage/utils/generateResponsePdf')
      const { pdfBlob } = await generateResponsePdfBlob({
        form: { title: formTitle, _id: formId ?? '' },
        submission: {
          refNo: responseId,
          submissionTime: timestamp,
          responses: exampleAnswers.map((row, index) => ({
            _id: String(index),
            fieldType: 'textfield',
            ...row,
          })),
        },
      })
      tab.location.href = URL.createObjectURL(pdfBlob)
    } catch {
      tab.close()
      setPdfError('failed')
    } finally {
      setPreparingPdf(false)
    }
  }

  const sampleNote =
    receipt && fixedAmountCents === undefined
      ? 'This preview uses sample submission details and a sample amount.'
      : 'This preview uses sample submission details.'

  // Measure the isolated document so the envelope and body scroll together.
  const sizeFrameToMessage = (frame: HTMLIFrameElement) => {
    const body = frame.contentDocument?.body
    if (!body) return
    observer.current?.disconnect()
    const resize = () => {
      const border = frame.offsetHeight - frame.clientHeight
      frame.style.height =
        Math.ceil(body.getBoundingClientRect().height + border) + 'px'
    }
    resize()
    observer.current = new ResizeObserver(resize)
    observer.current.observe(body)
  }

  return (
    <Stack spacing="1rem" minW={0} minH={0} flex={fullPage ? undefined : 1}>
      <Flex
        direction="column"
        flex={fullPage ? undefined : 1}
        border="1px solid"
        borderColor="neutral.300"
        borderRadius="4px"
        minH={0}
        overflowY={fullPage ? undefined : 'auto'}
        bg="white"
      >
        {/* The envelope sits outside the frame, which cannot take clicks. */}
        <Box
          as="header"
          flexShrink={0}
          p="1rem"
          color="secondary.700"
          borderBottom="1px solid"
          borderColor="neutral.300"
          overflowWrap="anywhere"
        >
          <Text as="h4" textStyle="subhead-1" mb="0.25rem">
            {previewSubject}
          </Text>
          <Text textStyle="body-2">From: {from}</Text>
          {recipientLabel && (
            <Text textStyle="body-2">To: {recipientLabel}</Text>
          )}
          {attachesPdf && (
            // The real email attaches the response PDF under this name.
            <HStack
              as="button"
              type="button"
              mt="0.75rem"
              px="0.75rem"
              py="0.375rem"
              spacing="0.5rem"
              border="1px solid"
              borderColor="neutral.300"
              borderRadius="4px"
              textStyle="body-2"
              textAlign="left"
              _hover={{ bg: 'neutral.100' }}
              _focusVisible={{
                outline: 'none',
                boxShadow: '0 0 0 2px var(--chakra-colors-primary-500)',
              }}
              _disabled={{ opacity: 0.6, cursor: 'wait' }}
              disabled={preparingPdf}
              onClick={openSamplePdf}
            >
              <Box
                as="span"
                aria-hidden
                bg="danger.500"
                color="white"
                borderRadius="2px"
                px="0.25rem"
                fontSize="0.625rem"
                fontWeight={700}
              >
                PDF
              </Box>
              <span>{`RefNo ${responseId}.pdf`}</span>
            </HStack>
          )}
          {attachesPdf && pdfError && (
            <InlineMessage variant="error" role="alert">
              {t(
                pdfError === 'blocked'
                  ? 'features.adminForm.settings.emailNotifications.pdfPopupBlocked'
                  : 'features.adminForm.settings.emailNotifications.pdfOpenFailed',
              )}
            </InlineMessage>
          )}
        </Box>
        <Box
          as="iframe"
          title="Email message preview"
          sandbox="allow-same-origin"
          onLoad={(event: React.SyntheticEvent<HTMLIFrameElement>) =>
            sizeFrameToMessage(event.currentTarget)
          }
          referrerPolicy="no-referrer"
          srcDoc={documentHtml}
          w="100%"
          flexShrink={0}
          minH={fullPage ? undefined : '16rem'}
          display="block"
          border="0"
        />
      </Flex>
      <Text textStyle="caption-1" color="secondary.500">
        {sampleNote}
      </Text>
    </Stack>
  )
}

export function OpenEmailPreviewButton({ onClick }: { onClick: () => void }) {
  return (
    <Tooltip label="Preview email in new tab">
      <IconButton
        type="button"
        variant="clear"
        colorScheme="secondary"
        aria-label="Preview email in new tab"
        icon={<BiLinkExternal aria-hidden />}
        onClick={onClick}
      />
    </Tooltip>
  )
}

export function AcknowledgementOffPreview() {
  const { t } = useTranslation()
  return (
    <Flex
      align="center"
      justify="center"
      p="1rem"
      textAlign="center"
      minH="16rem"
      flex={1}
      border="1px solid"
      borderColor="neutral.300"
      borderRadius="4px"
      bg="white"
    >
      <Text textStyle="body-2" color="secondary.500">
        {t('features.adminForm.settings.emailNotifications.acknowledgementOff')}
      </Text>
    </Flex>
  )
}

export function ScanEmailPreview({
  selector,
  onOpen,
  acknowledgementOff,
  ...message
}: ScanEmailPreviewProps) {
  const [openFailed, setOpenFailed] = useState(false)
  return (
    <Stack spacing="1rem" minW={0} minH={0} flex={1}>
      <HStack spacing="0.75rem" justify="space-between" flexWrap="wrap">
        <Text
          as="h3"
          id="email-preview-heading"
          textStyle="h4"
          color="secondary.700"
        >
          Email preview
        </Text>
        <HStack spacing="0.5rem" flex="1" maxW="22rem" minW="min(100%, 14rem)">
          <Box minW={0} flex="1">
            {selector}
          </Box>
          <OpenEmailPreviewButton onClick={() => setOpenFailed(!onOpen())} />
        </HStack>
      </HStack>
      {openFailed && (
        <InlineMessage variant="error" role="alert">
          The preview could not open in a new tab. You can still review it here.
        </InlineMessage>
      )}
      {acknowledgementOff ? (
        <>
          <AcknowledgementOffPreview />
          {/* Holds the sample note's line, so the card ends where an email's does. */}
          <Text textStyle="caption-1" aria-hidden>
            &nbsp;
          </Text>
        </>
      ) : (
        <EmailMessagePreview {...message} />
      )}
    </Stack>
  )
}
