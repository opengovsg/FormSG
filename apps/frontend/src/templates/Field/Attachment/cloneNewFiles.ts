export type ClonedFiles =
  | { kind: 'ok'; files: File[] }
  | { kind: 'unreadable'; file: File }

export const cloneNewFiles = async (
  current: File[],
  next: File[],
  cloneFile: (file: File) => Promise<File | null>,
): Promise<ClonedFiles> => {
  const clones = await Promise.all(
    next.map((file) => (current.includes(file) ? file : cloneFile(file))),
  )
  const unreadable = next.find((_, index) => clones[index] === null)
  if (unreadable) return { kind: 'unreadable', file: unreadable }
  return { kind: 'ok', files: clones.filter((file) => file !== null) }
}
