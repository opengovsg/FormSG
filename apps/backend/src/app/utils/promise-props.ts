/**
 * Awaits every promise in an object, keeping each result under its key. Plain
 * values, such as an unset optional key, are kept as they are.
 * Rejects as soon as any of the promises rejects.
 */
export const resolveObjectValues = async <T extends object>(promises: {
  [K in keyof T]: T[K] | PromiseLike<T[K]>
}): Promise<T> => {
  const entries = await Promise.all(
    Object.entries(promises).map(
      async ([key, promise]) => [key, await promise] as const,
    ),
  )
  return Object.fromEntries(entries) as T
}

/**
 * Awaits every promise in a Map, keeping each result under its key.
 * Rejects as soon as any of the promises rejects.
 */
export const resolveMapValues = async <K, V>(
  promises: Map<K, Promise<V>>,
): Promise<Map<K, V>> =>
  new Map(
    await Promise.all(
      Array.from(
        promises,
        async ([key, promise]) => [key, await promise] as const,
      ),
    ),
  )
