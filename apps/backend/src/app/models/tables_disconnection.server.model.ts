import { Mongoose, Schema } from 'mongoose'

import { ITablesDisconnection, ITablesDisconnectionModel } from '../../types'

const TABLES_DISCONNECTION_SCHEMA_ID = 'TablesDisconnection'

// Kept apart from the connections, so that nothing can take one that has ended
// for one that responses are sent to.
const TablesDisconnectionSchema = new Schema<
  ITablesDisconnection,
  ITablesDisconnectionModel
>({
  _id: { type: Schema.Types.ObjectId, required: true },
  connectionId: { type: String, required: true },
  databaseName: { type: String, default: '' },
  disconnectedAt: { type: Date, required: true },
  disconnectedBy: { type: String, default: null },
  isTablesTold: { type: Boolean, required: true },
})

const getTablesDisconnectionModel = (
  db: Mongoose,
): ITablesDisconnectionModel => {
  try {
    return db.model<ITablesDisconnection>(TABLES_DISCONNECTION_SCHEMA_ID)
  } catch {
    return db.model<ITablesDisconnection>(
      TABLES_DISCONNECTION_SCHEMA_ID,
      TablesDisconnectionSchema,
    )
  }
}

export default getTablesDisconnectionModel
