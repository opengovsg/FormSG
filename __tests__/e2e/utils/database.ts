import mongoose from 'mongoose'

const BACKEND_IN_MEMORY_DB_URI = 'mongodb://127.0.0.1:3000/test'

/**
 * Connects to mongo-memory-server instance.
 */
export const makeMongooseFixtures = async (): Promise<typeof mongoose> => {
  await mongoose.connect(BACKEND_IN_MEMORY_DB_URI)
  return mongoose
}
