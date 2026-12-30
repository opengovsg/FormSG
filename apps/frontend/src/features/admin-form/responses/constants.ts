import { enSG } from '~/i18n/locales/features/admin-form/responses/responses-page'

// TODO(#8204) Use text labels in i18n files
export const MRF_PENDING_RESPONSE_AT_LABEL = 'Pending response at'
export const MRF_WORKFLOW_STATUS_LABEL = 'Workflow status'
export const MRF_REMINDERS_LABEL = 'Reminders'
export const MRF_STATUS_TRACKING_LABEL = 'Status tracking link'

// English on purpose: cells are filtered on this; the table translates it.
export const SIGNATURE_ADDED_TEXT =
  enSG.storage.unlockedResponses.responsesTable.signatureCaptured

// Reserved pseudo-field ids CsvRecord injects into every CSV record. Listed
// in canonical column order so the generator can pin them to the front of
// the export regardless of which record introduced them.
export const CSV_DOWNLOAD_STATUS_COLUMN_ID = '000000000000000000000000'
export const CSV_MRF_WORKFLOW_STATUS_COLUMN_ID = '000000000000000000010001'
export const CSV_MRF_PENDING_RESPONSE_AT_COLUMN_ID = '000000000000000000010002'
export const CSV_FIXED_COLUMN_IDS = [
  CSV_DOWNLOAD_STATUS_COLUMN_ID,
  CSV_MRF_WORKFLOW_STATUS_COLUMN_ID,
  CSV_MRF_PENDING_RESPONSE_AT_COLUMN_ID,
]

// Reserved pseudo-field ids for the payment details CsvRecord injects. Kept
// static so the generator puts each value in the same column on every row.
export const CSV_PAYMENT_COLUMN_IDS = {
  id: '000000000000000000000001',
  amount: '000000000000000000000002',
  email: '000000000000000000000003',
  status: '000000000000000000000004',
  paymentDate: '000000000000000000000005',
  paymentIntentId: '000000000000000000000006',
  transactionFee: '000000000000000000000007',
  receiptUrl: '000000000000000000000008',
  payoutId: '000000000000000000000009',
  payoutDate: '00000000000000000000000a',
  products: '00000000000000000000000b',
} as const

export const TABLE_DECRYPTION_LIMIT = 10000

export const TABLE_ROW_RENDER_CHUNK = 50

export const CSV_BUFFER_MAX_RESPONSES = 10000

export const TABLE_DECRYPTION_PUBLISH_INTERVAL_MS = 250
