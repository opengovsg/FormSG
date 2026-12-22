import { Mongoose, Schema } from 'mongoose'

import {
  ITablesDelivery,
  ITablesDeliveryModel,
  TablesDeliveryOutcome,
  TablesDeliveryType,
} from '../../types'

const TABLES_DELIVERY_SCHEMA_ID = 'TablesDelivery'

const TablesDeliverySchema = new Schema<ITablesDelivery, ITablesDeliveryModel>({
  formId: { type: Schema.Types.ObjectId, required: true },
  submissionId: { type: Schema.Types.ObjectId, required: true },
  connectionId: { type: String, required: true },
  type: {
    type: String,
    enum: Object.values(TablesDeliveryType),
    required: true,
  },
  step: { type: Number, required: true },
  submittedAt: { type: Date, required: true },
  outcome: {
    type: String,
    enum: Object.values(TablesDeliveryOutcome),
    required: true,
  },
  status: { type: Number },
} as Record<keyof ITablesDelivery, object>)

// Finds the last delivery of each response on a page.
TablesDeliverySchema.index({ formId: 1, submissionId: 1, submittedAt: -1 })

const getTablesDeliveryModel = (db: Mongoose): ITablesDeliveryModel => {
  try {
    return db.model<ITablesDelivery>(TABLES_DELIVERY_SCHEMA_ID)
  } catch {
    return db.model<ITablesDelivery>(
      TABLES_DELIVERY_SCHEMA_ID,
      TablesDeliverySchema,
    )
  }
}

export default getTablesDeliveryModel
