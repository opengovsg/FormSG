import { test as baseTest } from '@playwright/test'
import { LOGGED_IN_KEY } from 'apps/frontend/src/constants/localStorage'
import { createHmac, randomUUID } from 'crypto'
import fs from 'fs'
import mongoose from 'mongoose'
import path from 'path'

import getAgencyModel from 'src/app/models/agency.server.model'
import { ADMIN_LOGIN_SESSION_COOKIE_NAME } from 'src/app/loaders/express/session'
import { retrieveUser } from 'src/app/modules/user/user.service'

import { ADMIN_EMAIL } from '../constants'
import { makeMongooseFixtures } from '../utils'

export { expect } from '@playwright/test'

const SESSION_TTL_MS = 24 * 60 * 60 * 1000

/**
 * Creates a logged-in session for `email` directly in the backend's session
 * store, the way the OTP login does, and returns the signed session cookie.
 * The login UI itself is covered by login.spec.ts.
 * @param {string} email the admin email to log in as
 * @returns {string} the session cookie value
 */
const mintSessionCookie = async (email: string): Promise<string> => {
  await makeMongooseFixtures()

  const agency = await getAgencyModel(mongoose)
    .findOne({ emailDomain: email.split('@').pop() })
    .orFail()
  const user = (await retrieveUser(email, agency._id))._unsafeUnwrap()

  const sessionId = randomUUID()
  const expires = new Date(Date.now() + SESSION_TTL_MS)
  await mongoose.connection
    .collection<{ _id: string; expires: Date; session: string }>('sessions')
    .insertOne({
      _id: sessionId,
      expires,
      session: JSON.stringify({
        cookie: {
          originalMaxAge: SESSION_TTL_MS,
          expires,
          secure: false,
          httpOnly: true,
          path: '/',
          sameSite: 'strict',
        },
        user: { _id: user._id },
      }),
    })

  // express-session cookies are `s:<id>.<base64 HMAC-SHA256 of id>`.
  const signature = createHmac('sha256', String(process.env.SESSION_SECRET))
    .update(sessionId)
    .digest('base64')
    .replace(/=+$/, '')
  return encodeURIComponent(`s:${sessionId}.${signature}`)
}

/**
 * Creates the logged-in state for the playwright test worker before running the
 * tests on this worker.
 */
export const test = baseTest.extend({
  storageState: async ({ baseURL }, use, testInfo) => {
    // Override storage state, use worker index to look up logged-in info and generate it lazily.
    const fileName = path.join(
      testInfo.project.outputDir,
      'storage-' + testInfo.workerIndex,
    )
    if (!fs.existsSync(fileName)) {
      const { hostname, origin } = new URL(String(baseURL))
      const storageState = {
        cookies: [
          {
            name: ADMIN_LOGIN_SESSION_COOKIE_NAME,
            value: await mintSessionCookie(ADMIN_EMAIL),
            domain: hostname,
            path: '/',
            expires: Math.floor((Date.now() + SESSION_TTL_MS) / 1000),
            httpOnly: true,
            secure: false,
            sameSite: 'Strict' as const,
          },
        ],
        // The frontend only treats the session as logged in once the login
        // page has set this flag.
        origins: [
          {
            origin,
            localStorage: [
              { name: LOGGED_IN_KEY, value: JSON.stringify(true) },
            ],
          },
        ],
      }
      fs.mkdirSync(path.dirname(fileName), { recursive: true })
      fs.writeFileSync(fileName, JSON.stringify(storageState))
    }
    await use(fileName)
  },
})
