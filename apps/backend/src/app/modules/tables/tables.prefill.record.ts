import { createHmac, timingSafeEqual } from 'crypto'
import { TablesPrefillRecord } from 'formsg-shared/types'

import config from '../../config/config'
import { spcpMyInfoConfig } from '../../config/features/spcp-myinfo.config'

// Derived so that nothing else signed with the session secret passes for one.
const SIGNING_KEY = createHmac('sha256', config.sessionSecret)
  .update('tables-prefill-record')
  .digest()

/** The one form, prefill and person that a record counts for. */
type RecordOwner = { formId: string; prefillId: string; nric: string }
type RecordContent = { questionIds: string[]; madeAt: number }

const sign = ({ formId, prefillId, nric }: RecordOwner, content = '') =>
  createHmac('sha256', SIGNING_KEY)
    .update(JSON.stringify([formId, prefillId, nric, content]))
    .digest()

/**
 * Says which questions Tables filled in, for the browser to give back with the
 * response. The browser can read it, so it holds no values and no NRIC.
 */
export const makePrefillRecord = (
  owner: RecordOwner,
  questionIds: string[],
): TablesPrefillRecord => {
  const content = Buffer.from(
    JSON.stringify({
      questionIds,
      madeAt: Date.now(),
    } satisfies RecordContent),
  ).toString('base64url')
  return {
    record: `${content}.${sign(owner, content).toString('base64url')}`,
    person: sign(owner).toString('base64url'),
  }
}

/**
 * The questions that Tables filled in. None unless this server made the record
 * for the same form, prefill and person, no longer ago than a login can last.
 */
export const readPrefillRecord = (
  owner: RecordOwner,
  record: string,
): string[] => {
  const [content, signature = ''] = record.split('.')
  if (!content) return []
  const [given, expected] = [
    Buffer.from(signature, 'base64url'),
    sign(owner, content),
  ]
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return []
  }
  const { questionIds, madeAt }: RecordContent = JSON.parse(
    Buffer.from(content, 'base64url').toString(),
  )
  const age = Date.now() - madeAt
  return age <= spcpMyInfoConfig.spCookieMaxAgePreserved ? questionIds : []
}
