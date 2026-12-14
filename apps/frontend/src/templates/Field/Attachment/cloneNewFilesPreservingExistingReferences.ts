export const cloneNewFilesPreservingExistingReferences = async (
  current: File[],
  next: File[],
  cloneFile: (file: File) => Promise<File | null>,
) => {
  const files = await Promise.all(
    next.map((file) => (current.includes(file) ? file : cloneFile(file))),
  )
  return files.filter((file) => file !== null)
}
