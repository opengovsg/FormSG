/** Mongoose documents do not behave like the plain objects of their types. */
export const toPlain = <T>(documents: unknown): T =>
  JSON.parse(JSON.stringify(documents ?? [])) as T
