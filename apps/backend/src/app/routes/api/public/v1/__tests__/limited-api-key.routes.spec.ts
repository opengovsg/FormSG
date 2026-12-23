import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import bcrypt from 'bcrypt'
import express, { Router } from 'express'
import { BasicField } from 'formsg-shared/types'
import mongoose, { Types } from 'mongoose'
import supertest from 'supertest-session'

import parserMiddlewares from 'src/app/loaders/express/parser'
import { getEncryptedFormModel } from 'src/app/models/form.server.model'
import getTablesConnectionModel from 'src/app/models/tables_connection.server.model'
import getUserModel from 'src/app/models/user.server.model'
import {
  captureLogs,
  setTablesUrl,
  startFakeTables,
  waitUntil,
  withFlag,
} from 'src/app/modules/tables/__tests__/tables.helpers'
import { runApiKeysCommand } from 'src/scripts/api-keys'
import { IFormDocument, IUserSchema, UserApiToken } from 'src/types'

import { ApiRouter } from '../../../api.routes'

// Prevent rate limiting.
jest.mock('src/app/utils/limit-rate')
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue(true),
  }),
}))
jest.mock('src/app/modules/webhook/webhook.validation', () => ({
  validateWebhookUrl: jest.fn().mockResolvedValue(undefined),
}))
// Avoid async refresh calls
jest.mock('src/app/modules/spcp/spcp.oidc.client.ts')

const EncryptForm = getEncryptedFormModel(mongoose)
const TablesConnection = getTablesConnectionModel(mongoose)
const User = getUserModel(mongoose)

const CONNECTION_ID = '11111111-2222-4333-8444-555555555555'
const ACCOUNT_EMAIL = 'platform@test.gov.sg'
const EDITOR_EMAIL = 'editor@test.gov.sg'
const REFUSED = { message: 'This API key cannot be used for this request' }

const TABLES_ROUTES = [
  'POST /public/v1/admin/forms/tables/list',
  'POST /public/v1/admin/forms/:formId/tables/questions',
  'POST /public/v1/admin/forms/:formId/tables/connect',
  'POST /public/v1/admin/forms/:formId/tables/disconnect',
  'POST /public/v1/admin/forms/:formId/tables/test',
]

type Layer = {
  regexp: RegExp & { fast_slash?: boolean }
  handle: Router
  route?: { path: string; methods: Record<string, boolean> }
}

const getMountPath = ({ regexp }: Layer): string => {
  if (regexp.fast_slash) return ''
  const path = regexp.source.match(/^\^((?:\\\/[\w-]+)+)\\\/\?\(\?=\\\/\|\$\)$/)
  // A router that this cannot read must fail the test, not be left out of it.
  // eslint-disable-next-line typesafe/no-throw-sync-func
  if (!path) throw new Error(`Unknown mount path ${regexp.source}`)
  return path[1].replace(/\\/g, '')
}

/** Every route of a router, so that a new one is tested as well. */
const listRoutes = (router: Router, prefix = ''): string[] =>
  (router.stack as unknown as Layer[]).flatMap((layer) => {
    if (layer.route) {
      const path = layer.route.path.replace(/\([^)]*\)/g, '')
      return Object.keys(layer.route.methods).map(
        (method) => `${method.toUpperCase()} ${prefix}${path}`,
      )
    }
    return layer.handle.stack
      ? listRoutes(layer.handle, prefix + getMountPath(layer))
      : []
  })

const publicRouters = (ApiRouter.stack as unknown as Layer[]).filter(
  ({ regexp, handle }) => handle.stack && regexp.source.includes('public'),
)
const routes = publicRouters.flatMap((layer) =>
  listRoutes(layer.handle, getMountPath(layer)),
)
const otherRoutes = routes.filter((route) => !TABLES_ROUTES.includes(route))

let isFlagOn = true
const app = withFlag(
  express().use(parserMiddlewares()).use('/api', ApiRouter),
  () => isFlagOn,
)

describe('API keys that are limited to Tables', () => {
  let tables: Awaited<ReturnType<typeof startFakeTables>>
  let account: IUserSchema
  let editorForm: IFormDocument
  let accountForm: IFormDocument
  let fullKey: string
  let limited: { id: string; key: string }

  beforeAll(async () => {
    await dbHandler.connect()
    tables = await startFakeTables()
  })
  beforeEach(async () => {
    isFlagOn = true
    setTablesUrl(tables.url)
    ;({ user: account, key: fullKey } = await insertAccount('platform', true))
    const { user: editor } = await dbHandler.insertFormCollectionReqs({
      mailName: 'editor',
    })
    editorForm = await insertForm(editor)
    accountForm = await insertForm(account)
    limited = await createKey()
  })
  afterEach(async () => {
    tables.reset()
    await dbHandler.clearDatabase()
  })
  afterAll(async () => {
    setTablesUrl('')
    await tables.stop()
    await dbHandler.closeDatabase()
  })

  const insertAccount = async (mailName: string, isPlatform: boolean) => {
    const userId = new Types.ObjectId()
    const key = `test_v1_${userId.toHexString()}_fullkey`
    const { user } = await dbHandler.insertFormCollectionReqs({
      userId,
      mailName,
      apiToken: {
        keyHash: await bcrypt.hash(key, 1),
        createdAt: new Date(),
        lastUsedAt: new Date(),
        isPlatform,
      } as UserApiToken,
    })
    return { user, key }
  }

  const insertForm = async (admin: IUserSchema) => {
    const form = await EncryptForm.create({
      title: 'Volunteer registration',
      admin: admin._id,
      publicKey: 'vuUYOfkrC7eiyqZ1OCZhMcjAvMQ7R4Z4zzDWB+og4G4=',
      form_fields: [generateDefaultField(BasicField.ShortText)],
    })
    await TablesConnection.create({
      _id: form._id,
      connectionId: CONNECTION_ID,
      database: { id: 'database', name: 'Volunteers' },
      connectedBy: 'someone@test.gov.sg',
      connectedAt: new Date(),
    })
    return form as unknown as IFormDocument
  }

  const createKey = async (email = ACCOUNT_EMAIL) => {
    const [id, key] = await runApiKeysCommand(['create', email])
    return { id: id.split(': ')[1], key: key.split(': ')[1] }
  }

  const call = (
    route: string,
    key: string,
    body: object = { userEmail: EDITOR_EMAIL },
    form = editorForm,
  ) => {
    const [method, path] = route.split(' ')
    const request = supertest(app)
      [method.toLowerCase() as 'get' | 'post' | 'patch' | 'head'](
        `/api${path.replace(':formId', String(form._id))}`,
      )
      .set('Authorization', `Bearer ${key}`)
    if (method === 'HEAD') return request
    return request.send({
      ...(TABLES_ROUTES.includes(route) && {
        connectionId: CONNECTION_ID,
        database: { id: 'database', name: 'Volunteers' },
      }),
      ...(method === 'PATCH' && {
        webhook: { url: 'https://webhook.example.test' },
      }),
      ...body,
    })
  }

  const getStored = async () =>
    JSON.stringify([
      await EncryptForm.find().lean(),
      await TablesConnection.find().lean(),
    ])

  it('should find the routes of the public API', () => {
    expect(routes).toEqual(expect.arrayContaining(TABLES_ROUTES))
    expect(otherRoutes).toEqual(
      expect.arrayContaining([
        'GET /public/v1/admin/forms/',
        'GET /public/v1/admin/forms/:formId/submissions/count',
        'GET /public/v1/admin/forms/:formId/submissions/download',
        'POST /public/v1/admin/forms/:formId/settings',
        'PATCH /public/v1/admin/forms/:formId/settings',
      ]),
    )
  })

  describe.each(otherRoutes)('%s', (route) => {
    it('should refuse a limited key for the form of a user', async () => {
      const before = await getStored()

      const response = await call(route, limited.key)

      expect(response.status).toBe(403)
      expect(response.body).toEqual(REFUSED)
      await expect(getStored()).resolves.toBe(before)
    })

    it('should refuse a limited key for the form of its own account', async () => {
      const before = await getStored()

      for (const body of [{}, { userEmail: ACCOUNT_EMAIL }]) {
        const response = await call(route, limited.key, body, accountForm)
        expect(response.status).toBe(403)
        expect(response.body).toEqual(REFUSED)
      }
      await expect(getStored()).resolves.toBe(before)
    })

    it('should still accept a platform key and a personal key', async () => {
      const { user, key } = await insertAccount('personal', false)
      const personalForm = await insertForm(user)

      expect((await call(route, fullKey)).status).toBe(200)
      expect((await call(route, fullKey, {}, accountForm)).status).toBe(200)
      expect((await call(route, key, {}, personalForm)).status).toBe(200)
    })
  })

  it('should refuse a limited key for HEAD requests', async () => {
    const gets = otherRoutes.filter((route) => route.startsWith('GET'))
    for (const route of gets) {
      const head = route.replace('GET', 'HEAD')
      for (const [key, status] of [
        [limited.key, 403],
        [fullKey, 200],
      ] as const) {
        const response = await call(head, key, undefined, accountForm)
        expect(response.status).toBe(status)
      }
    }
  })

  describe.each(TABLES_ROUTES)('%s', (route) => {
    it('should accept a limited key for a user', async () => {
      expect((await call(route, limited.key)).status).toBeLessThan(300)
    })

    it('should not act for the account of the key without an email', async () => {
      const response = await call(route, limited.key, {}, accountForm)

      expect(response.status).toBe(400)
    })

    it('should treat platform and personal keys as before', async () => {
      const { key } = await insertAccount('personal', false)

      expect((await call(route, fullKey)).status).toBeLessThan(300)
      expect((await call(route, key)).status).toBe(403)
    })

    it.each([['forms'], [''], [null], [undefined]])(
      'should refuse a key with %j as its limit',
      async (limit) => {
        await User.collection.updateOne(
          { _id: account._id },
          limit === undefined
            ? { $unset: { 'limitedApiKeys.0.limit': 1 } }
            : { $set: { 'limitedApiKeys.0.limit': limit } },
        )

        for (const each of [route, otherRoutes[0]]) {
          const response = await call(each, limited.key)
          expect(response.status).toBe(403)
          expect(response.body).toEqual(REFUSED)
        }
      },
    )
  })

  it('should not reach a form that the user cannot edit', async () => {
    const route = TABLES_ROUTES[1]

    const response = await call(route, limited.key, undefined, accountForm)

    expect(response.status).toBe(403)
    expect(response.body).not.toEqual(REFUSED)
  })

  it('should keep each key of an account apart', async () => {
    const { user, key } = await insertAccount('personal', false)
    const own = await createKey('personal@test.gov.sg')
    const form = await insertForm(user)

    expect((await call(TABLES_ROUTES[0], own.key)).status).toBe(200)
    expect((await call(TABLES_ROUTES[0], key)).status).toBe(403)
    expect((await call(otherRoutes[0], own.key, {}, form)).status).toBe(403)
    expect((await call(otherRoutes[0], key, {}, form)).status).toBe(200)
  })

  it('should accept two limited keys until one of them is revoked', async () => {
    const second = await createKey()
    for (const { key } of [limited, second, limited]) {
      expect((await call(TABLES_ROUTES[0], key)).status).toBe(200)
    }

    await runApiKeysCommand(['revoke', ACCOUNT_EMAIL, limited.id])

    for (const route of routes) {
      expect((await call(route, limited.key)).status).toBe(401)
    }
    expect((await call(TABLES_ROUTES[0], second.key)).status).toBe(200)
    expect((await call(otherRoutes[0], fullKey)).status).toBe(200)
  })

  it('should stop a full key that is revoked and leave limited keys alone', async () => {
    await runApiKeysCommand(['revoke', ACCOUNT_EMAIL, 'full'])

    for (const route of routes) {
      expect((await call(route, fullKey)).status).toBe(401)
    }
    expect((await call(TABLES_ROUTES[0], limited.key)).status).toBe(200)
  })

  it('should not be part of what is read about a user', async () => {
    const user = await User.findById(account._id)

    expect(JSON.stringify(user)).not.toContain('limitedApiKeys')
    expect(
      JSON.stringify(
        await User.create({
          email: 'new@test.gov.sg',
          agency: account.agency,
        }),
      ),
    ).not.toContain('limitedApiKeys')
  })

  it.each([
    ['the flag is off', () => (isFlagOn = false)],
    ['there is no address', () => setTablesUrl('')],
  ])('should do nothing with a limited key when %s', async (_, turnOff) => {
    turnOff()

    for (const route of [...routes, 'POST /public/v1/admin/forms/unknown']) {
      for (const body of [{ userEmail: EDITOR_EMAIL }, {}]) {
        const response = await call(route, limited.key, body)
        expect(response.status).toBe(403)
        expect(response.body).toEqual(REFUSED)
      }
    }
    for (const route of otherRoutes) {
      expect((await call(route, fullKey)).status).toBe(200)
    }
  })

  describe('logs', () => {
    const SECRET_ANSWER = 'an answer that must not be logged'
    let logs: ReturnType<typeof captureLogs>
    beforeEach(() => {
      logs = captureLogs()
    })
    afterEach(() => logs.stop())

    const expectUse = async (...parts: string[]) => {
      const line = await waitUntil(() =>
        logs.lines.find((line) => parts.every((part) => line.includes(part))),
      )
      const hashes = await User.findById(account._id)
        .select('apiToken limitedApiKeys')
        .lean()
      const all = logs.lines.join('\n')
      for (const secret of [
        limited.key.split('_')[3],
        hashes!.limitedApiKeys![0].keyHash,
        hashes!.apiToken!.keyHash,
        SECRET_ANSWER,
      ]) {
        expect(all).not.toContain(secret)
      }
      return line
    }

    it.each(TABLES_ROUTES)('should show who used %s', async (route) => {
      const response = await call(route, limited.key, {
        userEmail: EDITOR_EMAIL,
        answer: SECRET_ANSWER,
      })

      await expectUse(
        "action: 'logUse'",
        `request: '/${route.split('/').pop()}'`,
        `userEmail: '${EDITOR_EMAIL}'`,
        `id: '${limited.id}'`,
        `status: ${response.status}`,
        route.includes(':formId')
          ? `formId: '${editorForm._id}'`
          : 'formId: undefined',
      )
    })

    it('should show who was refused a form', async () => {
      await call(TABLES_ROUTES[1], limited.key, undefined, accountForm)

      await expectUse(
        `userEmail: '${EDITOR_EMAIL}'`,
        `formId: '${accountForm._id}'`,
        `id: '${limited.id}'`,
        'status: 403',
      )
    })

    it.each([{ connectionId: 1 }, { userEmail: 'not an email' }])(
      'should not show the key when the body has %j',
      async (body) => {
        const response = await call(TABLES_ROUTES[2], limited.key, {
          userEmail: EDITOR_EMAIL,
          ...body,
        })

        expect(response.status).toBe(400)
        await expectUse('Joi validation error')
      },
    )

    it.each(otherRoutes)('should show who was refused %s', async (route) => {
      await call(route, limited.key, {
        userEmail: EDITOR_EMAIL,
        answer: SECRET_ANSWER,
      })

      await expectUse(
        'API key refused because of its limit',
        `userEmail: '${EDITOR_EMAIL}'`,
        `id: '${limited.id}'`,
        `method: '${route.split(' ')[0]}'`,
        route.includes(':formId')
          ? `formId: '${editorForm._id}'`
          : 'formId: undefined',
      )
    })
  })
})
