import { useMemo } from 'react'
import {
  QueryClient,
  useInfiniteQuery,
  UseInfiniteQueryResult,
  useQuery,
  useQueryClient,
  UseQueryResult,
} from 'react-query'
import { useParams } from 'react-router'
import { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { FormFeedbackMetaDto, FormIssueMetaDto } from 'formsg-shared/types'
import {
  FormSubmissionMetadataQueryDto,
  SubmissionCountQueryDto,
  SubmissionMetadataList,
} from 'formsg-shared/types/submission'

import { adminFormKeys } from '../common/queries'

import { getFormIssues } from './FeedbackPage/issue/IssueService'
import { getFormFeedback } from './FeedbackPage/review/ReviewService'
import { useStorageResponsesContext } from './ResponsesPage/storage/StorageResponsesContext'
import { TABLE_RESPONSE_LIMIT } from './ResponsesPage/storage/UnlockedResponses/responseLimit'
import {
  countFormSubmissions,
  getAllDecryptedSubmission,
  getDecryptedSubmissionById,
  getFormSubmissionsMetadata,
} from './AdminSubmissionsService'
import {
  TABLE_DECRYPTION_PUBLISH_INTERVAL_MS,
  TABLE_ROW_RENDER_CHUNK,
} from './constants'
import { logProgress, perSecond, secondsSince } from './progressLog'
import { ResponsesChunk } from './responsesChunks'

/** The publish tick is 250ms, so this logs about once a second. */
const PROGRESS_LOG_EVERY_N_PUBLISHES = 4

export const adminFormResponsesKeys = {
  base: [...adminFormKeys.base, 'responses'] as const,
  id: (id: string) => [...adminFormResponsesKeys.base, id] as const,
  count: (id: string, dates: [startDate: string, endDate: string] | []) =>
    [...adminFormResponsesKeys.id(id), 'count', ...dates] as const,
  metadata: (id: string, params: FormSubmissionMetadataQueryDto) => {
    const builtParams = params.submissionId
      ? [params.submissionId]
      : [params.page ?? 1]
    return [
      ...adminFormResponsesKeys.id(id),
      'metadata',
      ...builtParams,
    ] as const
  },
  allMetadata: (id: string, dates: string[]) =>
    [...adminFormResponsesKeys.id(id), 'metadata', 'all', ...dates] as const,
  decryptedResponses: (id: string, dates: string[]) =>
    [
      ...adminFormResponsesKeys.id(id),
      'decrypted-responses',
      ...dates,
    ] as const,
  charts: (id: string, dates: string[]) =>
    [...adminFormResponsesKeys.base, 'charts', id, ...dates] as const,
  chunks: (id: string, dates: string[]) =>
    [...adminFormResponsesKeys.id(id), 'chunks', ...dates] as const,
  infiniteMetadata: (id: string) =>
    [...adminFormResponsesKeys.id(id), 'metadata', 'infinite'] as const,
  individual: (id: string, submissionId: string) =>
    [...adminFormResponsesKeys.id(id), 'individual', submissionId] as const,
  secretKey: (id: string) => [...adminFormResponsesKeys.id(id), 'secretKey'],
}

/** Update decrypted answers without completing a concurrent bulk fetch. */
export const updateDecryptedResponsesCache = (
  queryClient: QueryClient,
  queryKey: ReturnType<typeof adminFormResponsesKeys.decryptedResponses>,
  update: (
    current: Map<string, FormField[]> | undefined,
  ) => Map<string, FormField[]>,
): void => {
  const query = queryClient
    .getQueryCache()
    .find<Map<string, FormField[]>>(queryKey)
  if (!query) return
  // react-query 3 setQueryData dispatches success and clears isFetching.
  // These partial/individual answers must preserve the bulk query lifecycle.
  query.setState({
    ...query.state,
    data: update(query.state.data),
    dataUpdatedAt: Date.now(),
  })
}

export const adminFormFeedbackKeys = {
  base: [...adminFormKeys.base, 'feedback'] as const,
  id: (id: string) => [...adminFormFeedbackKeys.base, id] as const,
}
export const adminFormIssueKeys = {
  base: [...adminFormKeys.base, 'issues'] as const,
  id: (id: string) => [...adminFormIssueKeys.base, id] as const,
}

/**
 * @precondition Must be wrapped in a Router as `useParam` is used.
 */
export const useFormResponsesCount = (
  dates?: SubmissionCountQueryDto,
): UseQueryResult<number> => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  let dateParams: [startDate: string, endDate: string] | [] = []

  if (dates?.startDate && dates.endDate) {
    dateParams = [dates.startDate, dates.endDate]
  }

  return useQuery(
    adminFormResponsesKeys.count(formId, dateParams),
    () => countFormSubmissions({ formId, dates }),
    { staleTime: 0 },
  )
}

/**
 * @precondition Must be wrapped in a Router as `useParam` is used.
 */
export const useFormResponses = ({
  page = 1,
  submissionId,
  enabled = true,
}: {
  page?: number
  submissionId?: string
  enabled?: boolean
} = {}): UseQueryResult<SubmissionMetadataList> => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  const { secretKey } = useStorageResponsesContext()

  const params = useMemo(() => {
    if (submissionId) {
      return { submissionId }
    }
    return { page }
  }, [page, submissionId])

  return useQuery(
    adminFormResponsesKeys.metadata(formId, params),
    () => getFormSubmissionsMetadata(formId, params),
    {
      staleTime: 0,
      keepPreviousData: !submissionId,
      enabled: enabled && !!secretKey && (page > 0 || !!submissionId),
    },
  )
}

/**
 * Fetches the most recent TABLE_RESPONSE_LIMIT submissions in one request.
 * @precondition Must be wrapped in a Router as `useParam` is used.
 */
export const useAllFormResponses = ({
  enabled = true,
}: {
  enabled?: boolean
} = {}): UseQueryResult<SubmissionMetadataList> => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  const { secretKey, dateRange } = useStorageResponsesContext()
  const [startDate, endDate] = dateRange

  return useQuery(
    adminFormResponsesKeys.allMetadata(formId, dateRange),
    async () => {
      const startedAt = performance.now()
      logProgress('metadata fetch start', { pageSize: TABLE_RESPONSE_LIMIT })

      const result = await getFormSubmissionsMetadata(formId, {
        page: 1,
        pageSize: TABLE_RESPONSE_LIMIT,
        ...(startDate && endDate ? { startDate, endDate } : {}),
      })

      logProgress('metadata fetch done', {
        rows: result.metadata.length,
        totalOnForm: result.count,
        seconds: secondsSince(startedAt),
      })
      return result
    },
    {
      staleTime: 0,
      enabled: enabled && !!secretKey,
    },
  )
}

/**
 * @precondition Must be wrapped in a Router as `useParam` is used.
 */
export const useInfiniteFormResponses = ({
  enabled = true,
}: {
  enabled?: boolean
} = {}): UseInfiniteQueryResult<SubmissionMetadataList> => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  const { secretKey } = useStorageResponsesContext()

  return useInfiniteQuery(
    adminFormResponsesKeys.infiniteMetadata(formId),
    ({ pageParam = 1 }) =>
      getFormSubmissionsMetadata(formId, { page: pageParam }),
    {
      staleTime: 0,
      enabled: enabled && !!secretKey,
      getNextPageParam: (lastPage, allPages) => {
        const loaded = allPages.reduce(
          (total, page) => total + page.metadata.length,
          0,
        )
        if (loaded === 0 || loaded >= lastPage.count) return undefined
        return allPages.length + 1
      },
    },
  )
}

/**
 * @precondition Must be wrapped in a Router as `useParam` is used.
 */
export const useChunkedFormResponses = ({
  enabled = true,
  pageSize = TABLE_ROW_RENDER_CHUNK,
}: {
  enabled?: boolean
  pageSize?: number
} = {}): UseInfiniteQueryResult<ResponsesChunk> => {
  const chunkPageSize = pageSize + 1
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  const { secretKey, dateRange } = useStorageResponsesContext()
  const [startDate, endDate] = dateRange

  return useInfiniteQuery(
    [...adminFormResponsesKeys.chunks(formId, dateRange), pageSize],
    async ({ pageParam: before }: { pageParam?: string }) => {
      const dates = startDate && endDate ? { startDate, endDate } : {}
      const [list, decrypted] = await Promise.all([
        getFormSubmissionsMetadata(formId, {
          page: 1,
          pageSize: chunkPageSize,
          before,
          ...dates,
        }),
        getAllDecryptedSubmission({
          formId,
          secretKey: secretKey as string,
          startDate: startDate ?? '',
          endDate: endDate ?? '',
          downloadAttachments: false,
          isSortByLatest: true,
          limit: chunkPageSize,
          before,
        }),
      ])
      return {
        count: list.count,
        metadata: list.metadata,
        responses: new Map(
          decrypted.map(({ submissionId, responses }) => [
            submissionId,
            responses,
          ]),
        ),
        nextCursor:
          list.metadata.length === chunkPageSize ? list.nextCursor : undefined,
      }
    },
    {
      staleTime: Infinity,
      refetchOnWindowFocus: false,
      enabled: enabled && !!secretKey,
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    },
  )
}

/**
 * @precondition Must be wrapped in a Router as `useParam` is used.
 */
export const useSearchedResponse = ({
  submissionId,
  enabled = true,
}: {
  submissionId?: string
  enabled?: boolean
}) => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  const { secretKey } = useStorageResponsesContext()

  return useQuery(
    adminFormResponsesKeys.individual(formId, submissionId ?? ''),
    () =>
      getDecryptedSubmissionById({
        formId,
        submissionId: submissionId as string,
        secretKey,
      }),
    { enabled: enabled && !!submissionId && !!secretKey },
  )
}

/**
 * @precondition Must be wrapped in a Router as `useParam` is used.
 */
export const useDecryptedResponsesBySubmissionId = ({
  enabled = true,
}: {
  enabled?: boolean
} = {}): UseQueryResult<Map<string, FormField[]>> => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  const { secretKey, dateRange } = useStorageResponsesContext()
  const [startDate, endDate] = dateRange
  const queryClient = useQueryClient()
  const queryKey = adminFormResponsesKeys.decryptedResponses(formId, dateRange)

  return useQuery(
    queryKey,
    async () => {
      const decrypted = new Map<string, FormField[]>()
      let lastPublishedAt = 0
      let publishCount = 0
      const startedAt = performance.now()

      logProgress('decrypt start', { limit: TABLE_RESPONSE_LIMIT })

      const publish = () => {
        updateDecryptedResponsesCache(
          queryClient,
          queryKey,
          () => new Map(decrypted),
        )
      }

      await getAllDecryptedSubmission({
        formId,
        secretKey: secretKey as string,
        startDate: startDate ?? '',
        endDate: endDate ?? '',
        downloadAttachments: false,
        isSortByLatest: true,
        limit: TABLE_RESPONSE_LIMIT,
        onSubmissionDecrypted: ({ submissionId, responses }) => {
          decrypted.set(submissionId, responses)
          const now = performance.now()
          if (now - lastPublishedAt < TABLE_DECRYPTION_PUBLISH_INTERVAL_MS) {
            return
          }
          lastPublishedAt = now
          publish()

          publishCount += 1
          if (publishCount % PROGRESS_LOG_EVERY_N_PUBLISHES === 0) {
            logProgress('decrypting', {
              done: decrypted.size,
              of: TABLE_RESPONSE_LIMIT,
              perSecond: perSecond(decrypted.size, startedAt),
              seconds: secondsSince(startedAt),
            })
          }
        },
      })

      logProgress('decrypt done', {
        done: decrypted.size,
        seconds: secondsSince(startedAt),
      })

      return decrypted
    },
    {
      staleTime: Infinity,
      enabled: enabled && !!secretKey,
    },
  )
}

/**
 * @precondition Must be wrapped in a Router as `useParam` is used.
 */
export const useFormFeedback = (): UseQueryResult<FormFeedbackMetaDto> => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  return useQuery(
    adminFormFeedbackKeys.id(formId),
    () => getFormFeedback(formId),
    { staleTime: 0 },
  )
}

/**
 * @precondition Must be wrapped in a Router as `useParam` is used.
 */
export const useFormIssues = (): UseQueryResult<FormIssueMetaDto> => {
  const { formId } = useParams()
  if (!formId) throw new Error('No formId provided')

  return useQuery(adminFormIssueKeys.id(formId), () => getFormIssues(formId), {
    staleTime: 0,
  })
}
