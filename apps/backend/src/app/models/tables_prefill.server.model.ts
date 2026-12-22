import { Mongoose, Schema } from 'mongoose'

import { ITablesPrefill, ITablesPrefillModel } from '../../types'

const TABLES_PREFILL_SCHEMA_ID = 'TablesPrefill'

// Kept apart from the form, so that a copy of the form does not have it.
const TablesPrefillSchema = new Schema<ITablesPrefill, ITablesPrefillModel>({
  _id: { type: Schema.Types.ObjectId, required: true },
  prefillId: { type: String, required: true },
  setUpBy: { type: String, required: true },
  setUpAt: { type: Date, required: true },
  isUpdating: { type: Boolean },
  removedBy: { type: String },
})

const getTablesPrefillModel = (db: Mongoose): ITablesPrefillModel => {
  try {
    return db.model<ITablesPrefill>(TABLES_PREFILL_SCHEMA_ID)
  } catch {
    return db.model<ITablesPrefill>(
      TABLES_PREFILL_SCHEMA_ID,
      TablesPrefillSchema,
    )
  }
}

export default getTablesPrefillModel
