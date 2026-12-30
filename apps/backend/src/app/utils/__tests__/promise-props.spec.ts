import { resolveObjectValues } from '../promise-props'

const resolveAfter = <T>(value: T, ms: number) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), ms))

describe('promise-props', () => {
  describe('resolveObjectValues', () => {
    it('should keep each value under its key whatever order they resolve in', async () => {
      const result = await resolveObjectValues({
        slow: resolveAfter('a', 10),
        fast: Promise.resolve(1),
      })

      expect(result).toEqual({ slow: 'a', fast: 1 })
    })

    it('should return an empty object when given one', async () => {
      await expect(resolveObjectValues({})).resolves.toEqual({})
    })

    it('should reject with the original error when a promise rejects', async () => {
      const error = new Error('failed')

      await expect(
        resolveObjectValues({
          ok: Promise.resolve(1),
          bad: Promise.reject(error),
        }),
      ).rejects.toBe(error)
    })
  })
})
