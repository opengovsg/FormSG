import { datadogLogs } from '@datadog/browser-logs'

import { FormSavedView, FormSavedViewInput } from 'formsg-shared/types'
import {
  FormSubmissionMetadataQueryDto,
  SubmissionCountQueryDto,
  SubmissionDto,
  SubmissionMetadataList,
  SubmissionType,
} from 'formsg-shared/types/submission'
import { decryptWithSecretKey } from 'formsg-shared/utils/crypto'

import { env } from '~/env'

import formsgSdk from '~utils/formSdk'
import { ApiService } from '~services/ApiService'

import { ADMIN_FORM_ENDPOINT } from '../common/AdminViewFormService'

import {
  killWorkers,
  makeWorkerApiAndCleanup,
} from './common/utils/decryptionWorker'
import { getEncryptedResponsesStream } from './ResponsesPage/storage/StorageResponsesService'
import { CleanableDecryptionWorkerApi } from './ResponsesPage/storage/types'
import { augmentDecryptedResponses } from './ResponsesPage/storage/utils/augmentDecryptedResponses'
import {
  buildFormFieldMetaMap,
  processDecryptedContent,
  processDecryptedContentV4,
} from './ResponsesPage/storage/utils/processDecryptedContent'
import { ResponsesChunk } from './responsesChunks'

export const createFormSavedView = async (
  formId: string,
  savedView: FormSavedViewInput,
): Promise<FormSavedView[]> =>
  ApiService.post<FormSavedView[]>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/saved-views`,
    savedView,
  ).then(({ data }) => data)

export const updateFormSavedView = async (
  formId: string,
  savedViewId: string,
  savedView: FormSavedViewInput,
): Promise<FormSavedView[]> =>
  ApiService.put<FormSavedView[]>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/saved-views/${savedViewId}`,
    savedView,
  ).then(({ data }) => data)

export const deleteFormSavedView = async (
  formId: string,
  savedViewId: string,
): Promise<FormSavedView[]> =>
  ApiService.delete<FormSavedView[]>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/saved-views/${savedViewId}`,
  ).then(({ data }) => data)

/**
 * Counts the number of submissions for a given form
 * @param urlParameters Mapping of the url parameters to values
 * @returns The number of form submissions
 */
export const countFormSubmissions = async ({
  formId,
  dates,
}: {
  formId: string
  dates?: Partial<SubmissionCountQueryDto>
}): Promise<number> => {
  const queryUrl = `${ADMIN_FORM_ENDPOINT}/${formId}/submissions/count`
  if (dates && dates.startDate && dates.endDate) {
    return ApiService.get(queryUrl, {
      params: dates,
    }).then(({ data }) => data)
  }
  return ApiService.get(queryUrl).then(({ data }) => data)
}

/**
 * Get of submissions metadata for a given form
 * @param formId fomID to retrieve metadata on
 * @returns The metadata of the form
 */
export const getFormSubmissionsMetadata = async (
  formId: string,
  queryParams: FormSubmissionMetadataQueryDto,
  abortController?: AbortController,
): Promise<SubmissionMetadataList> => {
  return ApiService.get(
    `${ADMIN_FORM_ENDPOINT}/${formId}/submissions/metadata`,
    {
      params: queryParams,
      signal: abortController?.signal,
    },
  ).then(({ data }) => data)
}

export const getResponsesChunk = async ({
  formId,
  secretKey,
  dateRange: [startDate, endDate],
  before,
  size,
  abortController,
}: {
  formId: string
  secretKey: string
  dateRange: string[]
  before?: string
  size: number
  abortController?: AbortController
}): Promise<ResponsesChunk> => {
  const pageSize = size + 1
  const [list, decrypted] = await Promise.all([
    getFormSubmissionsMetadata(
      formId,
      {
        page: 1,
        pageSize,
        before,
        ...(startDate && endDate ? { startDate, endDate } : {}),
      },
      abortController,
    ),
    getAllDecryptedSubmission({
      formId,
      secretKey,
      startDate: startDate ?? '',
      endDate: endDate ?? '',
      downloadAttachments: false,
      isSortByLatest: true,
      limit: pageSize,
      before,
      abortController,
    }),
  ])
  return {
    count: list.count,
    metadata: list.metadata,
    responses: new Map(
      decrypted.map(({ submissionId, responses }) => [submissionId, responses]),
    ),
    nextCursor: list.metadata.length === pageSize ? list.nextCursor : undefined,
  }
}

/**
 * Returns the data of a single submission of a given storage mode form
 * @param arg.formId The id of the form to query
 * @param arg.submissionId The id of the submission
 * @returns The data of the submission
 */
const getEncryptedSubmissionById = async ({
  formId,
  submissionId,
}: {
  formId: string
  submissionId: string
}): Promise<SubmissionDto> => {
  return ApiService.get<SubmissionDto>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/submissions/${submissionId}`,
  ).then(({ data }) => data)
}

export const getDecryptedSubmissionById = async ({
  formId,
  submissionId,
  secretKey,
}: {
  formId: string
  submissionId: string
  secretKey?: string
}) => {
  if (!secretKey) return

  const encryptedSubmission = await getEncryptedSubmissionById({
    formId,
    submissionId,
  })

  let processedContent, submissionSecretKey, mrfVersion, stepToken
  switch (encryptedSubmission.submissionType) {
    case SubmissionType.Encrypt: {
      const decryptedContent = formsgSdk.crypto.decrypt(secretKey, {
        encryptedContent: encryptedSubmission.content,
        verifiedContent: encryptedSubmission.verified,
        version: encryptedSubmission.version,
      })
      if (!decryptedContent) {
        throw new Error(
          'This response could not be opened. Refresh the page and try again.',
        )
      }
      processedContent = processDecryptedContent(decryptedContent)
      break
    }
    case SubmissionType.Multirespondent: {
      const formFieldsMeta = buildFormFieldMetaMap(
        encryptedSubmission.form_fields,
      )
      const decryptedV4 = formsgSdk.cryptoV3.decryptToV4(
        secretKey,
        {
          encryptedContent: encryptedSubmission.encryptedContent,
          encryptedSubmissionSecretKey:
            encryptedSubmission.encryptedSubmissionSecretKey,
          verifiedContent: encryptedSubmission.verifiedContent,
          version: encryptedSubmission.version,
          encryptedStepToken: encryptedSubmission.encryptedStepToken,
        },
        formFieldsMeta,
      )

      if (!decryptedV4) {
        datadogLogs.logger.error('Could not decrypt MRF response in v4', {
          meta: {
            action: 'getDecryptedSubmissionById',
            formId,
            submissionId,
          },
        })
        throw new Error(
          'This response could not be opened. Refresh the page and try again.',
        )
      }

      processedContent = processDecryptedContentV4(
        encryptedSubmission.form_fields,
        encryptedSubmission.form_logics,
        decryptedV4.responses,
        decryptedV4.verified,
      )
      submissionSecretKey = decryptedV4.submissionSecretKey
      mrfVersion = encryptedSubmission.mrfVersion
      stepToken = decryptedV4.stepToken
      break
    }
  }

  if (!processedContent)
    throw new Error(
      'This response could not be opened. Refresh the page and try again.',
    )

  const responses = augmentDecryptedResponses(
    processedContent,
    encryptedSubmission.attachmentMetadata,
  )

  // Add metadata for display.
  return {
    refNo: encryptedSubmission.refNo,
    submissionTime: encryptedSubmission.submissionTime,
    submissionSecretKey,
    payment: encryptedSubmission.payment,
    mrf:
      encryptedSubmission.submissionType === SubmissionType.Multirespondent
        ? encryptedSubmission.mrfMeta
        : undefined,
    responses,
    mrfVersion,
    stepToken,
    workflowHistory:
      encryptedSubmission.submissionType === SubmissionType.Multirespondent
        ? {
            submittedSteps: encryptedSubmission.submittedSteps ?? [],
            authType: encryptedSubmission.authType,
            workflow: encryptedSubmission.workflow,
            workflowEvents: (encryptedSubmission.workflowEvents ?? []).map(
              (event) =>
                'remarks' in event && event.remarks
                  ? {
                      ...event,
                      remarks:
                        decryptWithSecretKey(secretKey, event.remarks) ??
                        event.remarks,
                    }
                  : event,
            ),
          }
        : undefined,
  }
}

export const stopWorkflow = ({
  formId,
  submissionId,
  emails,
  remarks,
}: {
  formId: string
  submissionId: string
  emails: string[]
  remarks?: string
}): Promise<{ stoppedAt: string }> =>
  ApiService.post<{ stoppedAt: string }>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/submissions/${submissionId}/stop`,
    { emails, remarks },
  ).then(({ data }) => data)

type DecryptedContent = NonNullable<ReturnType<typeof formsgSdk.crypto.decrypt>>
export type DecryptedSubmission = Pick<DecryptedContent, 'responses'>

export type IdentifiedDecryptedSubmission = DecryptedSubmission & {
  submissionId: string
}

export const getAllDecryptedSubmission = async ({
  formId,
  secretKey,
  startDate,
  endDate,
  downloadAttachments,
  isSortByLatest,
  limit,
  before,
  abortController,
  onSubmissionDecrypted,
}: {
  formId: string
  secretKey: string
  startDate: string
  endDate: string
  downloadAttachments: boolean
  isSortByLatest: boolean
  limit: number
  before?: string
  abortController?: AbortController
  onSubmissionDecrypted?: (submission: IdentifiedDecryptedSubmission) => void
}): Promise<IdentifiedDecryptedSubmission[]> => {
  const numWorkers = window.navigator.hardwareConcurrency ?? 1
  const workerPool: CleanableDecryptionWorkerApi[] = []
  let currentSubmissionIndex = 0

  for (let i = workerPool.length; i < numWorkers; i++) {
    workerPool.push(makeWorkerApiAndCleanup())
  }

  try {
    const submissionsStream = await getEncryptedResponsesStream(
      formId,
      {
        startDate,
        endDate,
        downloadAttachments,
        isSortByLatest,
        limit,
        before,
      },
      abortController,
    )

    const decryptSubmissionPromises: Promise<IdentifiedDecryptedSubmission>[] =
      []

    const reader = submissionsStream.getReader()
    let read: (result: ReadableStreamReadResult<string>) => void

    await reader.read().then(
      (read = async (result) => {
        if (result.done) return
        const { workerApi } = workerPool[currentSubmissionIndex % numWorkers]
        decryptSubmissionPromises.push(
          workerApi
            .parseAndDecryptSubmissionData({
              submissionStreamDtoString: result.value,
              secretKey,
              workerCtxOptions: {
                formsgSdkMode: env.formsgSdkMode,
              },
            })
            .then((result) => {
              if (!result.isParseSuccessful || !result.isDecryptionSuccessful) {
                throw new Error(
                  'Some responses could not be loaded. Refresh the page and try again.',
                )
              }
              const submission = {
                submissionId: result.parsedSubmission._id,
                responses: result.decryptedResponses,
              }
              onSubmissionDecrypted?.(submission)
              return submission
            }),
        )
        currentSubmissionIndex++
        return reader.read().then(read)
      }),
    )

    return await Promise.all(decryptSubmissionPromises)
  } finally {
    killWorkers(workerPool)
  }
}

export const addAssignees = ({
  formId,
  submissionId,
  emails,
  submissionSecretKey,
  stepToken,
  expectedStepNumber,
  remarks,
}: {
  formId: string
  submissionId: string
  emails: string[]
  submissionSecretKey: string
  remarks?: string
  stepToken?: string
  /** The pending step shown to the admin; the server rejects a stale page. */
  expectedStepNumber: number
}): Promise<{ stepNumber: number; emails: string[] }> =>
  ApiService.post<{ stepNumber: number; emails: string[] }>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/submissions/${submissionId}/assignees`,
    { emails, submissionSecretKey, stepToken, expectedStepNumber, remarks },
  ).then(({ data }) => data)

export const sendBackWorkflow = ({
  formId,
  submissionId,
  targetStepNumber,
  expectedStepNumber,
  submissionSecretKey,
  remarks,
  stepOneRecipientEmail,
  clearResponses,
}: {
  formId: string
  submissionId: string
  targetStepNumber: number
  expectedStepNumber: number
  submissionSecretKey: string
  remarks?: string
  stepOneRecipientEmail?: string
  clearResponses: boolean
}): Promise<{ stepNumber: number; emails: string[] }> =>
  ApiService.post<{ stepNumber: number; emails: string[] }>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/submissions/${submissionId}/send-back`,
    {
      targetStepNumber,
      expectedStepNumber,
      submissionSecretKey,
      remarks,
      stepOneRecipientEmail,
      clearResponses,
    },
  ).then(({ data }) => data)

export const fixWorkflowStep = ({
  formId,
  submissionId,
  targetStepNumber,
  expectedStepNumber,
  submissionSecretKey,
  remarks,
  clearResponses,
  stepOneRecipientEmail,
}: {
  formId: string
  submissionId: string
  targetStepNumber: number
  expectedStepNumber: number
  submissionSecretKey: string
  clearResponses: boolean
  remarks?: string
  stepOneRecipientEmail?: string
}): Promise<{ stepNumber: number; emails: string[] }> =>
  ApiService.post<{ stepNumber: number; emails: string[] }>(
    `${ADMIN_FORM_ENDPOINT}/${formId}/submissions/${submissionId}/fix-step`,
    {
      targetStepNumber,
      expectedStepNumber,
      submissionSecretKey,
      remarks,
      clearResponses,
      stepOneRecipientEmail,
    },
  ).then(({ data }) => data)
