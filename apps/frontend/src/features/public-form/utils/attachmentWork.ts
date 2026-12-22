export interface AttachmentWork {
  /** Registers a drop, which resolves true once the field holds the new files. */
  track: (work: Promise<boolean>) => Promise<void>
  /** Resolves when no drop is in progress; false if any failed meanwhile. */
  waitForAll: () => Promise<boolean>
}

export const createAttachmentWork = (): AttachmentWork => {
  const pending = new Set<Promise<boolean>>()
  let failureCount = 0
  return {
    track: async (work) => {
      pending.add(work)
      let isStored = false
      try {
        isStored = await work
      } finally {
        pending.delete(work)
        if (!isStored) failureCount++
      }
    },
    waitForAll: async () => {
      const failureCountBefore = failureCount
      // Drops that start while we wait are awaited too.
      while (pending.size) await Promise.allSettled(pending)
      return failureCount === failureCountBefore
    },
  }
}
