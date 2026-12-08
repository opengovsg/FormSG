import {
  MutableRefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useParams } from 'react-router'
import type { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { SavedViewColumnFilter, SubmissionMetadata } from 'formsg-shared/types'

import { getResponsesChunk } from '~features/admin-form/responses/AdminSubmissionsService'
import { matchesColumnFilters } from '~features/admin-form/responses/common/utils/responseSearch'
import { ResponsesChunk } from '~features/admin-form/responses/responsesChunks'

import { useStorageResponsesContext } from '../../StorageResponsesContext'
import { TABLE_RESPONSE_LIMIT } from '../responseLimit'

export type RowValueGetter = (
  row: SubmissionMetadata,
  responses: FormField[] | undefined,
  columnId: string,
) => string | undefined

export interface FilterScanState {
  metadata: SubmissionMetadata[]
  responses: Map<string, FormField[]>
  matchCount: number
  scanned: number
  total?: number
  isDone: boolean
  isStopped: boolean
  isError: boolean
}

export const SCAN_CHUNK_SIZE = 2000
export const SCAN_KEEP_LIMIT = TABLE_RESPONSE_LIMIT
const SCAN_DEBOUNCE_MS = 300

export const EMPTY_SCAN: FilterScanState = {
  metadata: [],
  responses: new Map(),
  matchCount: 0,
  scanned: 0,
  isDone: false,
  isStopped: false,
  isError: false,
}

export const scanResponses = async ({
  fetchChunk,
  matches,
  keepLimit,
  signal,
  onProgress,
}: {
  fetchChunk: (before?: string) => Promise<ResponsesChunk>
  matches: (row: SubmissionMetadata, responses?: FormField[]) => boolean
  keepLimit: number
  signal: AbortSignal
  onProgress: (state: FilterScanState) => void
}): Promise<void> => {
  const metadata: SubmissionMetadata[] = []
  const responses = new Map<string, FormField[]>()
  let matchCount = 0
  let scanned = 0
  let previousChunkIds = new Set<string>()
  let before: string | undefined

  do {
    const chunk = await fetchChunk(before)
    if (signal.aborted) return
    const chunkIds = new Set<string>()
    for (const row of chunk.metadata) {
      chunkIds.add(row.refNo)
      if (previousChunkIds.has(row.refNo)) continue
      scanned += 1
      const rowResponses = chunk.responses.get(row.refNo)
      if (!matches(row, rowResponses)) continue
      matchCount += 1
      if (metadata.length >= keepLimit) continue
      metadata.push(row)
      if (rowResponses) responses.set(row.refNo, rowResponses)
    }
    previousChunkIds = chunkIds
    before = chunk.nextCursor
    onProgress({
      metadata: [...metadata],
      responses: new Map(responses),
      matchCount,
      scanned,
      total: chunk.count,
      isDone: !before,
      isStopped: false,
      isError: false,
    })
  } while (before)
}

export const useFilterScan = ({
  enabled,
  columnFilters,
  getRowValue,
}: {
  enabled: boolean
  columnFilters: SavedViewColumnFilter[]
  getRowValue: MutableRefObject<RowValueGetter | undefined>
}): {
  scan?: FilterScanState
  scanKey: string
  stopScan: () => void
  restartScan: () => void
} => {
  const { formId } = useParams()
  const { secretKey, dateRange } = useStorageResponsesContext()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{
    key: string
    scan: FilterScanState
  }>()
  const controllerRef = useRef<AbortController>()

  const scanKey = JSON.stringify({ columnFilters, dateRange, attempt })

  useEffect(() => {
    if (!enabled || !formId || !secretKey) return
    const controller = new AbortController()
    controllerRef.current = controller
    const publish = (scan: FilterScanState) => {
      if (!controller.signal.aborted) setResult({ key: scanKey, scan })
    }
    const timer = setTimeout(() => {
      scanResponses({
        fetchChunk: (before) =>
          getResponsesChunk({
            formId,
            secretKey,
            dateRange,
            before,
            size: SCAN_CHUNK_SIZE,
            abortController: controller,
          }),
        matches: (row, responses) =>
          matchesColumnFilters(
            (columnId) => getRowValue.current?.(row, responses, columnId),
            columnFilters,
          ),
        keepLimit: SCAN_KEEP_LIMIT,
        signal: controller.signal,
        onProgress: publish,
      }).catch(() =>
        setResult((current) => {
          if (controller.signal.aborted) return current
          const scan = current?.key === scanKey ? current.scan : EMPTY_SCAN
          return { key: scanKey, scan: { ...scan, isError: true } }
        }),
      )
    }, SCAN_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, formId, secretKey, scanKey])

  const stopScan = useCallback(() => {
    controllerRef.current?.abort()
    setResult(
      (current) =>
        current && {
          ...current,
          scan: { ...current.scan, isStopped: !current.scan.isDone },
        },
    )
  }, [])

  const restartScan = useCallback(() => setAttempt((count) => count + 1), [])

  return {
    scan: enabled && result?.key === scanKey ? result.scan : undefined,
    scanKey,
    stopScan,
    restartScan,
  }
}
