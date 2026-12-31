import { MongoMemoryReplSet } from 'mongodb-memory-server-core'
import mongoose from 'mongoose'

let replSet: MongoMemoryReplSet | undefined

/**
 * Connect to an in-memory single-node replica set, which supports transactions
 */
const connect = async (): Promise<typeof mongoose> => {
  replSet = await MongoMemoryReplSet.create({
    binary: { version: process.env.MONGO_BINARY_VERSION || '6.0.19' },
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  })
  const conn = await mongoose.connect(replSet.getUri(), {
    directConnection: true,
  })
  // Every registered model builds indexes on connect, and discriminators share
  // a collection. A build still running makes the first transaction conflict.
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()))
  return conn
}

/**
 * Remove all documents, keeping collections and indexes
 */
const clearDatabase = async (): Promise<void> => {
  const collections = await mongoose.connection.db.collections()
  for (const collection of collections) {
    await collection.deleteMany({})
  }
}

const closeDatabase = async (): Promise<void> => {
  await mongoose.disconnect()
  await replSet?.stop()
  replSet = undefined
}

const replSetDbHandler = { connect, clearDatabase, closeDatabase }

export default replSetDbHandler
