import { predictLength } from 'client-zip'

export const predictZipSize = (files: File[]): number =>
  Number(predictLength(files.map(({ name, size }) => ({ name, size }))))
