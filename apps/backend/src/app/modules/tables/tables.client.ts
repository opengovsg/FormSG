import { Joi } from 'celebrate'

import { IPopulatedForm } from '../../../types'
import { tablesConfig } from '../../config/features/tables.config'
import { webhooksAndVerifiedContentConfig } from '../../config/features/webhook-verified-content.config'
import { createLoggerWithLabel } from '../../config/logger'

import { TABLES_DELIVERY_VERSION } from './tables.constants'
import { createTablesSignatureHeader } from './tables.signature'

const logger = createLoggerWithLabel(module)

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

export type TablesRequest = { type: string; [key: string]: unknown }

/**
 * Asks Tables about something else than a response. Never rejects.
 *
 * @returns the answer, if it is what was asked for, and the status, if there
 * is one
 */
export const askTables = async <T>(
  about: 'prefill' | 'options',
  form: TablesForm,
  asked: TablesRequest,
  schema: Joi.Schema,
  timeoutMs: number,
): Promise<{ answer?: T; status?: number }> => {
  // Never what is asked or answered, which can be an NRIC and its values.
  const meta = {
    action: 'askTables',
    formId: String(form._id),
    about,
    type: asked.type,
  }
  try {
    const url = new URL(`/api/formsg/${about}`, tablesConfig.responsesUrl).href
    const response = await postToTables(url, { ...asked, form }, timeoutMs)
    const { status } = response
    if (status === 200) {
      const { value, error } = schema.validate(await response.json(), {
        stripUnknown: true,
      })
      if (!error) return { answer: value, status }
    } else {
      await ignoreBody(response)
      if (status === 204) return { status }
    }
    logger.warn({
      message: 'Tables did not answer as asked',
      meta: { ...meta, status },
    })
    return { status }
  } catch (error) {
    logger.warn({
      message: 'Tables did not answer',
      meta: { ...meta, ...describeError(error) },
    })
    return {}
  }
}
