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
  isRunning: boolean
  isStopped: boolean
  isError: boolean
}

export const SCAN_CHUNK_SIZES = [50, 200, 500, 2000]
export const SCAN_KEEP_LIMIT = TABLE_RESPONSE_LIMIT
const SCAN_DEBOUNCE_MS = 300

export interface FilterScanner {
  snapshot: () => FilterScanState
  scanUntil: (
    target: number,
    signal: AbortSignal,
    onProgress: (state: FilterScanState) => void,
  ) => Promise<void>
}

export const createFilterScanner = ({
  fetchChunk,
  matches,
  keepLimit,
}: {
  fetchChunk: (
    before: string | undefined,
    size: number,
  ) => Promise<ResponsesChunk>
  matches: (row: SubmissionMetadata, responses?: FormField[]) => boolean
  keepLimit: number
}): FilterScanner => {
  const metadata: SubmissionMetadata[] = []
  const responses = new Map<string, FormField[]>()
  let matchCount = 0
  let scanned = 0
  let total: number | undefined
  let chunkCount = 0
  let previousChunkIds = new Set<string>()
  let before: string | undefined
  let isDone = false

  const snapshot = (): FilterScanState => ({
    metadata: [...metadata],
    responses: new Map(responses),
    matchCount,
    scanned,
    total,
    isDone,
    isRunning: false,
    isStopped: false,
    isError: false,
  })

  const scanUntil: FilterScanner['scanUntil'] = async (
    target,
    signal,
    onProgress,
  ) => {
    while (!isDone && metadata.length < target) {
      const size =
        SCAN_CHUNK_SIZES[Math.min(chunkCount, SCAN_CHUNK_SIZES.length - 1)]
      const chunk = await fetchChunk(before, size)
      if (signal.aborted) return
      chunkCount += 1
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
      isDone = !before
      total = chunk.count
      onProgress(snapshot())
    }
  }

  return { snapshot, scanUntil }
}

export const useFilterScan = ({
  enabled,
  columnFilters,
  getRowValue,
  target,
}: {
  enabled: boolean
  columnFilters: SavedViewColumnFilter[]
  getRowValue: MutableRefObject<RowValueGetter | undefined>
  target: number
}): {
  scan?: FilterScanState
  scanKey: string
  stopScan: () => void
  resumeScan: () => void
} => {
  const { formId } = useParams()
  const { secretKey, dateRange } = useStorageResponsesContext()
  const [result, setResult] = useState<{
    key: string
    scan: FilterScanState
  }>()
  const scannerRef = useRef<{
    key: string
    scanner: FilterScanner
    controller?: AbortController
    isRunning?: boolean
  }>()

  const scanKey = JSON.stringify({ columnFilters, dateRange })

  useEffect(() => {
    if (!enabled || !formId || !secretKey) return
    const timer = setTimeout(() => {
      const scanner = createFilterScanner({
        fetchChunk: (before, size) =>
          getResponsesChunk({
            formId,
            secretKey,
            dateRange,
            before,
            size,
            abortController: scannerRef.current?.controller,
          }),
        matches: (row, responses) =>
          matchesColumnFilters(
            (columnId) => getRowValue.current?.(row, responses, columnId),
            columnFilters,
          ),
        keepLimit: SCAN_KEEP_LIMIT,
      })
      scannerRef.current = { key: scanKey, scanner }
      setResult({ key: scanKey, scan: scanner.snapshot() })
    }, SCAN_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      scannerRef.current?.controller?.abort()
      scannerRef.current = undefined
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, formId, secretKey, scanKey])

  const scan = enabled && result?.key === scanKey ? result.scan : undefined
  const shouldRun =
    !!scan &&
    !scan.isDone &&
    !scan.isRunning &&
    !scan.isStopped &&
    !scan.isError &&
    scan.metadata.length < target

  useEffect(() => {
    const current = scannerRef.current
    if (!shouldRun || !current || current.key !== scanKey) return
    if (current.isRunning) return
    const controller = new AbortController()
    current.controller = controller
    current.isRunning = true
    const publish = (next: Partial<FilterScanState>) => {
      if (controller.signal.aborted) return
      setResult((latest) =>
        latest?.key === scanKey
          ? { key: scanKey, scan: { ...latest.scan, ...next } }
          : latest,
      )
    }
    publish({ isRunning: true })
    current.scanner
      .scanUntil(target, controller.signal, (state) =>
        publish({ ...state, isRunning: true }),
      )
      .then(() => publish({ isRunning: false }))
      .catch(() => publish({ isRunning: false, isError: true }))
      .finally(() => {
        current.isRunning = false
      })
  }, [scanKey, shouldRun, target])

  const stopScan = useCallback(() => {
    scannerRef.current?.controller?.abort()
    setResult(
      (current) =>
        current && {
          ...current,
          scan: {
            ...current.scan,
            isRunning: false,
            isStopped: !current.scan.isDone,
          },
        },
    )
  }, [])

  const resumeScan = useCallback(
    () =>
      setResult(
        (current) =>
          current && {
            ...current,
            scan: { ...current.scan, isStopped: false },
          },
      ),
    [],
  )

  return { scan, scanKey, stopScan, resumeScan }
}
