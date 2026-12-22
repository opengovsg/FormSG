import { IPopulatedForm } from '../../../types'
import { webhooksAndVerifiedContentConfig } from '../../config/features/webhook-verified-content.config'

import { TABLES_DELIVERY_VERSION } from './tables.constants'
import { createTablesSignatureHeader } from './tables.signature'

export type TablesForm = Pick<IPopulatedForm, '_id' | 'title'>

/**
 * An error can quote the answers in its message, its cause or the request that
 * it carries, so only its name and code are logged.
 */
export const describeError = (error: unknown) => {
  const { name, code, cause } = (error ?? {}) as {
    name?: string
    code?: unknown
    cause?: { code?: unknown }
  }
  return { errorName: name, errorCode: cause?.code ?? code }
}

/** Signs a request to Tables and sends it, once. Rejects without an answer. */
export const postToTables = async (
  url: string,
  {
    form,
    submission,
    ...message
  }: {
    type: string
    form: TablesForm
    submission?: { id: string }
    [key: string]: unknown
  },
  timeoutMs: number,
): Promise<Response> => {
  const formId = String(form._id)
  const body = Buffer.from(
    JSON.stringify({
      version: TABLES_DELIVERY_VERSION,
      ...message,
      form: { id: formId, title: form.title },
      submission,
    }),
  )
  return fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-FormSG-Signature': createTablesSignatureHeader({
        url,
        submissionId: submission?.id ?? formId,
        formId,
        time: Date.now(),
        body,
        secretKey: webhooksAndVerifiedContentConfig.signingSecretKey,
      }),
    },
    body,
    redirect: 'manual',
    // Covers reading the answer too.
    signal: AbortSignal.timeout(timeoutMs),
  })
}

export const ignoreBody = (response: Response) =>
  response.body?.cancel().catch(() => undefined)
