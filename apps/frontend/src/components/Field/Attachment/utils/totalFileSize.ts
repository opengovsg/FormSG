export const totalFileSize = (files: File[]) =>
  files.reduce((bytes, file) => bytes + file.size, 0)
