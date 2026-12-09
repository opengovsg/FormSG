import type { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { SubmissionMetadata } from 'formsg-shared/types/submission'

import { flattenResponsesChunks, ResponsesChunk } from './responsesChunks'

const chunk = (refNos: string[]): ResponsesChunk => ({
  count: 3,
  metadata: refNos.map((refNo) => ({ refNo }) as SubmissionMetadata),
  responses: new Map(refNos.map((refNo) => [refNo, [] as FormField[]])),
})

describe('flattenResponsesChunks', () => {
  it('keeps the row a chunk edge repeats once, in newest-first order', () => {
    const first = chunk(['c', 'b'])
    const second = chunk(['b', 'a'])

    const { metadata, responses } = flattenResponsesChunks([first, second])

    expect(metadata.map(({ refNo }) => refNo)).toEqual(['c', 'b', 'a'])
    expect(responses.get('b')).toBe(first.responses.get('b'))
    expect(responses.size).toBe(3)
  })

  it('is empty before any chunk loads', () => {
    expect(flattenResponsesChunks(undefined).metadata).toEqual([])
  })
})
