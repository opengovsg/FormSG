import mongoose from 'mongoose'

/**
 * Connects to mongo-memory-server instance.
 */
export const makeMongooseFixtures = async (): Promise<typeof mongoose> => {
  const dbUri = 'mongodb://127.0.0.1:3000/test' // TODO: hardcoding uri as the port and path are fixed and doesn't respect values in __tests__/e2e/setup/setupConfig.ts

  await mongoose.connect(dbUri)
  return mongoose
}
