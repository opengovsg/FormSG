import cuid from 'cuid'
import type mongoose from 'mongoose'

import getFormModel from 'src/app/models/form.server.model'
import type { IFormModel } from 'src/types'

import { makeMongooseFixtures } from '../utils/database'

import { test as authenticatedTest } from './auth'

export { expect } from './auth'

export type TestForm = {
  Form: IFormModel
  title: string
}

export const test = authenticatedTest.extend<
  { testForm: TestForm },
  { db: typeof mongoose }
>({
  db: [
    async ({}, use) => {
      const db = await makeMongooseFixtures()
      await use(db)
      await db.connection.close()
    },
    { scope: 'worker' },
  ],
  testForm: async ({ db }, use) => {
    const Form = getFormModel(db)
    // Pick the title before creation so teardown can find the form even if
    // setup fails before the API or builder returns its ID.
    const title = `e2e-test-${cuid()}`
    await use({ Form, title })
    await Form.deleteOne({ title })
  },
})
