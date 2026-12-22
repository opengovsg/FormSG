import { test as baseTest } from '@playwright/test'
import { LOGGED_IN_KEY } from 'apps/frontend/src/constants/localStorage'
import { createHmac, randomUUID } from 'crypto'
import fs from 'fs'
import mongoose from 'mongoose'
import path from 'path'

import config from 'src/app/config/config'
import { ADMIN_LOGIN_SESSION_COOKIE_NAME } from 'src/app/loaders/express/session'
import getAgencyModel from 'src/app/models/agency.server.model'
import { retrieveUser } from 'src/app/modules/user/user.service'

import { ADMIN_EMAIL } from '../constants'
import { makeMongooseFixtures } from '../utils'

export { expect } from '@playwright/test'

const { maxAge, ...sessionCookieOptions } = config.cookieSettings ?? {}
const SESSION_TTL_MS = Number(maxAge)

const upsertAdmin = async (email: string) => {
  await makeMongooseFixtures()
  const agency = await getAgencyModel(mongoose)
    .findOne({ emailDomain: email.split('@').pop() })
    .orFail()
  return (await retrieveUser(email, agency._id))._unsafeUnwrap()
}

const saveSession = async (sessionId: string, userId: unknown) => {
  const expires = new Date(Date.now() + SESSION_TTL_MS)
  await mongoose.connection
    .collection<{ _id: string; expires: Date; session: string }>('sessions')
    .insertOne({
      _id: sessionId,
      expires,
      session: JSON.stringify({
        cookie: {
          ...sessionCookieOptions,
          originalMaxAge: SESSION_TTL_MS,
          expires,
          path: '/',
        },
        user: { _id: userId },
      }),
    })
}

const expressSessionCookieValue = (sessionId: string) => {
  const signature = createHmac('sha256', config.sessionSecret)
    .update(sessionId)
    .digest('base64')
    .replace(/=+$/, '')
  return encodeURIComponent(`s:${sessionId}.${signature}`)
}

// Same result as the OTP login; the login UI itself is covered by login.spec.ts.
const mintSessionCookieValue = async (email: string): Promise<string> => {
  const user = await upsertAdmin(email)
  const sessionId = randomUUID()
  await saveSession(sessionId, user._id)
  return expressSessionCookieValue(sessionId)
}

const frontendLoggedInFlag = {
  name: LOGGED_IN_KEY,
  value: JSON.stringify(true),
}

const loggedInStorageState = async (baseURL: string) => {
  const { hostname, origin } = new URL(baseURL)
  return {
    cookies: [
      {
        name: ADMIN_LOGIN_SESSION_COOKIE_NAME,
        value: await mintSessionCookieValue(ADMIN_EMAIL),
        domain: hostname,
        path: '/',
        expires: Math.floor((Date.now() + SESSION_TTL_MS) / 1000),
        httpOnly: true,
        secure: false,
        sameSite: 'Strict' as const,
      },
    ],
    origins: [{ origin, localStorage: [frontendLoggedInFlag] }],
  }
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
      fs.mkdirSync(path.dirname(fileName), { recursive: true })
      fs.writeFileSync(
        fileName,
        JSON.stringify(await loggedInStorageState(String(baseURL))),
      )
    }
    await use(fileName)
  },
})
