import type { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { SubmissionMetadata } from 'formsg-shared/types'

import { ResponsesChunk } from '~features/admin-form/responses/responsesChunks'

import {
  createFilterScanner,
  FilterScanState,
  SCAN_CHUNK_SIZES,
} from './useFilterScan'

const chunk = (refNos: string[], nextCursor?: string): ResponsesChunk => ({
  count: 9,
  metadata: refNos.map((refNo) => ({ refNo }) as SubmissionMetadata),
  responses: new Map(refNos.map((refNo) => [refNo, [] as FormField[]])),
  nextCursor,
})

const CHUNKS: Record<string, ResponsesChunk> = {
  '': chunk(['i', 'h', 'g'], 'g'),
  g: chunk(['g', 'f', 'e', 'd'], 'd'),
  d: chunk(['d', 'c', 'b', 'a']),
}

const setup = ({
  keepLimit = 10,
  matches = (row: SubmissionMetadata) => row.refNo !== 'h',
} = {}) => {
  const fetchChunk = vi.fn<
    (before: string | undefined, size: number) => Promise<ResponsesChunk>
  >(async (before) => CHUNKS[before ?? ''])
  const scanner = createFilterScanner({ fetchChunk, matches, keepLimit })
  const progress: FilterScanState[] = []
  const scanUntil = (target: number, signal = new AbortController().signal) =>
    scanner.scanUntil(target, signal, (state) => progress.push(state))
  return { fetchChunk, scanner, progress, scanUntil }
}

describe('createFilterScanner', () => {
  it('stops once it has enough matches, and resumes from the cursor', async () => {
    const { fetchChunk, scanner, scanUntil } = setup()

    await scanUntil(2)
    expect(fetchChunk).toHaveBeenCalledTimes(1)
    expect(scanner.snapshot().metadata.map(({ refNo }) => refNo)).toEqual([
      'i',
      'g',
    ])
    expect(scanner.snapshot().isDone).toBe(false)

    await scanUntil(4)
    expect(fetchChunk.mock.calls.map(([before]) => before)).toEqual([
      undefined,
      'g',
    ])
    expect(scanner.snapshot().metadata.map(({ refNo }) => refNo)).toEqual([
      'i',
      'g',
      'f',
      'e',
      'd',
    ])
  })

  it('counts the repeated edge row once and finishes at the last chunk', async () => {
    const { scanner, scanUntil } = setup()

    await scanUntil(100)

    const state = scanner.snapshot()
    expect(state.scanned).toBe(9)
    expect(state.matchCount).toBe(8)
    expect(state.isDone).toBe(true)
    expect(state.total).toBe(9)
  })

  it('starts with small chunks and grows them', async () => {
    const { fetchChunk, scanUntil } = setup()

    await scanUntil(100)

    expect(fetchChunk.mock.calls.map(([, size]) => size)).toEqual(
      SCAN_CHUNK_SIZES.slice(0, 3),
    )
  })

  it('counts matches past the keep limit without keeping them', async () => {
    const { scanner, scanUntil } = setup({ keepLimit: 2 })

    await scanUntil(100)

    const state = scanner.snapshot()
    expect(state.matchCount).toBe(8)
    expect(state.metadata).toHaveLength(2)
    expect(state.isDone).toBe(true)
  })

  it('drops a chunk that arrives after an abort, so a resume fetches it again', async () => {
    const { fetchChunk, scanner, progress, scanUntil } = setup()
    const controller = new AbortController()
    controller.abort()

    await scanUntil(2, controller.signal)
    expect(progress).toEqual([])
    expect(scanner.snapshot().scanned).toBe(0)

    await scanUntil(2)
    expect(fetchChunk.mock.calls.map(([before]) => before)).toEqual([
      undefined,
      undefined,
    ])
  })
})
