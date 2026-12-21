export const canCompressImage = (file: File) =>
  file.type === 'image/jpeg' || file.type === 'image/png'
