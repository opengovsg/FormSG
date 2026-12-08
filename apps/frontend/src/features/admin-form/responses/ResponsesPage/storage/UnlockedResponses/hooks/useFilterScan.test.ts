import type { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { SubmissionMetadata } from 'formsg-shared/types'

import { ResponsesChunk } from '~features/admin-form/responses/responsesChunks'

import { FilterScanState, scanResponses } from './useFilterScan'

const chunk = (
  refNos: string[],
  nextCursor?: string,
  count = 5,
): ResponsesChunk => ({
  count,
  metadata: refNos.map((refNo) => ({ refNo }) as SubmissionMetadata),
  responses: new Map(refNos.map((refNo) => [refNo, [] as FormField[]])),
  nextCursor,
})

const runScan = async (
  chunks: Record<string, ResponsesChunk>,
  {
    keepLimit = 10,
    matches = (row: SubmissionMetadata) => row.refNo !== 'c',
    signal = new AbortController().signal,
  } = {},
) => {
  const progress: FilterScanState[] = []
  const fetchChunk = vi.fn(async (before?: string) => chunks[before ?? ''])
  await scanResponses({
    fetchChunk,
    matches,
    keepLimit,
    signal,
    onProgress: (state) => progress.push(state),
  })
  return { progress, fetchChunk }
}

describe('scanResponses', () => {
  it('scans every chunk by cursor, counting the repeated edge row once', async () => {
    const { progress, fetchChunk } = await runScan({
      '': chunk(['e', 'd', 'c'], 'cursor-c'),
      'cursor-c': chunk(['c', 'b', 'a']),
    })

    expect(fetchChunk.mock.calls.map(([before]) => before)).toEqual([
      undefined,
      'cursor-c',
    ])
    const last = progress[progress.length - 1]
    expect(last.scanned).toBe(5)
    expect(last.matchCount).toBe(4)
    expect(last.metadata.map(({ refNo }) => refNo)).toEqual([
      'e',
      'd',
      'b',
      'a',
    ])
    expect(last.isDone).toBe(true)
    expect(progress[0].isDone).toBe(false)
  })

  it('counts every match but keeps rows only up to the limit', async () => {
    const { progress } = await runScan(
      { '': chunk(['e', 'd', 'b', 'a']) },
      { keepLimit: 2 },
    )

    const last = progress[progress.length - 1]
    expect(last.matchCount).toBe(4)
    expect(last.metadata.map(({ refNo }) => refNo)).toEqual(['e', 'd'])
    expect([...last.responses.keys()]).toEqual(['e', 'd'])
  })

  it('stops without publishing once aborted', async () => {
    const controller = new AbortController()
    controller.abort()

    const { progress } = await runScan(
      { '': chunk(['e'], 'next'), next: chunk(['d']) },
      { signal: controller.signal },
    )

    expect(progress).toEqual([])
  })
})
