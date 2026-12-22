import { Mongoose, Schema } from 'mongoose'

import { ITablesDropdown, ITablesDropdownModel } from '../../types'

const TABLES_DROPDOWN_SCHEMA_ID = 'TablesDropdown'

// Kept apart from the form, so that a copy of the form has the list as ordinary
// options, and so that a refresh does not count as an edit of the field.
const TablesDropdownSchema = new Schema<ITablesDropdown, ITablesDropdownModel>({
  _id: { type: String, required: true },
  fieldId: { type: String, required: true },
  sourceId: { type: String, required: true },
  setUpBy: { type: String, required: true },
  setUpAt: { type: Date, required: true },
  version: { type: String, required: true },
  listDigest: { type: String, required: true },
  checkAfter: { type: Date, required: true },
  refreshedAt: { type: Date, required: true },
  problem: { type: String },
  removed: [
    {
      _id: false,
      value: { type: String, required: true },
      removedAt: { type: Date, required: true },
    },
  ],
  endedBy: { type: String },
  isTablesTold: { type: Boolean },
} as Record<keyof ITablesDropdown, object>)

const getTablesDropdownModel = (db: Mongoose): ITablesDropdownModel => {
  try {
    return db.model<ITablesDropdown>(TABLES_DROPDOWN_SCHEMA_ID)
  } catch {
    return db.model<ITablesDropdown>(
      TABLES_DROPDOWN_SCHEMA_ID,
      TablesDropdownSchema,
    )
  }
}

export default getTablesDropdownModel
