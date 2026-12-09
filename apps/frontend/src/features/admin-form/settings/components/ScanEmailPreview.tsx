import { ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { BiLinkExternal } from 'react-icons/bi'
import { Box, HStack, Stack, Text } from '@chakra-ui/react'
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
    // Keep the template's original body spacing inside the message while
    // the envelope spans the full frame width, like an email client's header.
    const message = doc.createElement('main')
    message.style.margin = doc.body.style.margin || '8px'
    message.style.display = 'flow-root'
    message.append(...Array.from(doc.body.childNodes))
    doc.body.style.margin = '0'
    // Include the email template's bottom margin in its measured page height.
    doc.body.style.display = 'flow-root'
    doc.body.append(message)
    doc.body.insertAdjacentHTML(
      'afterbegin',
      renderToStaticMarkup(
        <header
          style={{
            background: 'white',
            color: '#2c2e34',
            borderBottom: '1px solid #e0e4eb',
            padding: '1rem',
            overflowWrap: 'anywhere',
            fontFamily:
              'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          }}
        >
          <h1
            style={{
              margin: '0 0 0.25rem',
              fontSize: '1rem',
              lineHeight: '1.5',
              fontWeight: 600,
            }}
          >
            {previewSubject}
          </h1>
          <div style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>
            <div>From: {from}</div>
            {recipientLabel && <div>To: {recipientLabel}</div>}
          </div>
        </header>,
      ),
    )
    return '<!doctype html>' + doc.documentElement.outerHTML
  }, [
    branded,
    confirmation,
    content,
    formTitle,
    hasStatusTracker,
    includeSummary,
    workflowOutcome,
    previewSubject,
    from,
    recipientLabel,
    receipt,
    fixedAmountCents,
    includeWorkflowJson,
    includeFormIdInJson,
    formId,
  ])

  const sampleNote =
    receipt && fixedAmountCents === undefined
      ? 'This preview uses sample submission details and a sample amount.'
      : 'This preview uses sample submission details.'

  // A full-page preview has a single scrollbar on the page. Allow reading the
  // frame's layout only in that mode. Scripts remain disabled in both frames.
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
    <Stack spacing="1rem" minW={0} flex={fullPage ? undefined : 1}>
      <Box
        as="iframe"
        title="Email message preview"
        sandbox={fullPage ? 'allow-same-origin' : ''}
        onLoad={
          fullPage
            ? (event: React.SyntheticEvent<HTMLIFrameElement>) =>
                sizeFrameToMessage(event.currentTarget)
            : undefined
        }
        referrerPolicy="no-referrer"
        srcDoc={documentHtml}
        w="100%"
        flex={fullPage ? undefined : 1}
        minH={fullPage ? undefined : '16rem'}
        display="block"
        border="1px solid"
        borderColor="neutral.300"
        borderRadius="4px"
      />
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

export function ScanEmailPreview({
  selector,
  onOpen,
  ...message
}: ScanEmailPreviewProps) {
  const [openFailed, setOpenFailed] = useState(false)
  return (
    <Stack spacing="1rem" minW={0} flex={1}>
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
      <EmailMessagePreview {...message} />
    </Stack>
  )
}
