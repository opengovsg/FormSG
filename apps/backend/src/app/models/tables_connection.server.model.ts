import { Mongoose, Schema } from 'mongoose'

import { ITablesConnection, ITablesConnectionModel } from '../../types'

const TABLES_CONNECTION_SCHEMA_ID = 'TablesConnection'

// Kept apart from the form, so that a copy of the form does not have it and
// form settings can neither show nor change it.
const TablesConnectionSchema = new Schema<
  ITablesConnection,
  ITablesConnectionModel
>({
  _id: { type: Schema.Types.ObjectId, required: true },
  connectionId: { type: String, required: true },
  database: {
    id: { type: String, required: true },
    name: { type: String, default: '' },
  },
  connectedBy: { type: String, required: true },
  connectedAt: { type: Date, required: true },
})

const getTablesConnectionModel = (db: Mongoose): ITablesConnectionModel => {
  try {
    return db.model<ITablesConnection>(TABLES_CONNECTION_SCHEMA_ID)
  } catch {
    return db.model<ITablesConnection>(
      TABLES_CONNECTION_SCHEMA_ID,
      TablesConnectionSchema,
    )
  }
}

export default getTablesConnectionModel
