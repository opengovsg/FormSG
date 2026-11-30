import { renderHook } from '@testing-library/react'

import { FormResponseMode } from 'formsg-shared/types'

import { useFieldAssignments } from './useFieldAssignments'

const { getForm } = vi.hoisted(() => ({ getForm: vi.fn() }))
vi.mock('./useCreateTabForm', () => ({ useCreateTabForm: getForm }))

describe('Create field assignments', () => {
  it('shows every owning step in workflow order and keeps duplicate names', () => {
    getForm.mockReturnValue({
      data: {
        responseMode: FormResponseMode.Multirespondent,
        workflow: [
          { step_name: 'Review', edit: ['remarks', 'name'] },
          { edit: ['remarks'] },
          { step_name: 'Review', edit: ['remarks'] },
        ],
      },
    })
    const { result } = renderHook(useFieldAssignments)
    expect(result.current?.get('remarks')).toEqual([
      'Review',
      'Step 2',
      'Review',
    ])
    expect(result.current?.get('name')).toEqual(['Review'])
    expect(result.current?.has('unassigned')).toBe(false)
  })

  it.each([FormResponseMode.Multirespondent, FormResponseMode.Encrypt])(
    'omits assignment information without a workflow (%s)',
    (responseMode) => {
      getForm.mockReturnValue({ data: { responseMode, workflow: [] } })
      expect(renderHook(useFieldAssignments).result.current).toBeUndefined()
    },
  )
})
