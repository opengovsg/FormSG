export interface AttachmentWork {
  /** Registers a drop that resolves true once the field holds the new files. */
  track: (work: Promise<boolean>) => void
  /** Resolves when no drop is in progress; false if any awaited drop failed. */
  waitForAll: () => Promise<boolean>
}

export const createAttachmentWork = (): AttachmentWork => {
  const pending = new Set<Promise<boolean>>()
  return {
    track: (work) => {
      const settled = work.catch(() => false)
      pending.add(settled)
      settled.finally(() => pending.delete(settled))
    },
    waitForAll: async () => {
      let ok = true
      // Drops that start while we wait are awaited too.
      while (pending.size) {
        const results = await Promise.all([...pending])
        ok = ok && results.every(Boolean)
      }
      return ok
    },
  }
}
