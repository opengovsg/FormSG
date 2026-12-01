import { act, renderHook } from '@testing-library/react'

import { useSessionStorage } from '../useSessionStorage'

describe('useSessionStorage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    window.sessionStorage.clear()
  })

  it('reads and writes the stored value', () => {
    window.sessionStorage.setItem('key', JSON.stringify('stored'))

    const { result } = renderHook(() => useSessionStorage('key', 'initial'))
    expect(result.current[0]).toBe('stored')

    act(() => result.current[1]('updated'))

    expect(result.current[0]).toBe('updated')
    expect(window.sessionStorage.getItem('key')).toBe(JSON.stringify('updated'))
  })

  describe('when the browser blocks storage', () => {
    beforeEach(() => {
      vi.spyOn(window, 'sessionStorage', 'get').mockImplementation(() => {
        throw new DOMException('The operation is insecure.', 'SecurityError')
      })
    })

    it('falls back to the initial value', () => {
      const { result } = renderHook(() => useSessionStorage('key', 'initial'))

      expect(result.current[0]).toBe('initial')
    })

    it('keeps updates in memory', () => {
      const { result } = renderHook(() => useSessionStorage('key', 'initial'))

      act(() => result.current[1]('updated'))

      expect(result.current[0]).toBe('updated')
    })

    it('removes without throwing', () => {
      const { result } = renderHook(() => useSessionStorage('key', 'initial'))

      expect(() => result.current[2]()).not.toThrow()
    })
  })
})
