import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'

import getUserModel from 'src/app/models/user.server.model'
import { UserApiToken } from 'src/types'

import { main, runApiKeysCommand } from '../api-keys'

const User = getUserModel(mongoose)
const EMAIL = 'platform@test.gov.sg'
const API_TOKEN = {
  keyHash: 'hash of the full key',
  createdAt: new Date('2026-01-02'),
  lastUsedAt: new Date('2026-01-03'),
  isPlatform: true,
} as UserApiToken

const create = async () => {
  const [idLine, keyLine] = await runApiKeysCommand(['create', EMAIL])
  return {
    id: idLine.split(': ')[1],
    key: keyLine.split(': ')[1],
  }
}

const getStored = () =>
  User.findOne({ email: EMAIL }).select('apiToken limitedApiKeys').lean()

describe('api-keys', () => {
  beforeAll(() => dbHandler.connect())
  beforeEach(() =>
    dbHandler.insertFormCollectionReqs({
      mailName: 'platform',
      apiToken: API_TOKEN,
    }),
  )
  afterEach(() => dbHandler.clearDatabase())
  afterAll(() => dbHandler.closeDatabase())

  it('should store only a hash of a new key and leave the full key alone', async () => {
    const { id, key } = await create()

    const stored = await getStored()
    expect(stored?.apiToken).toMatchObject(API_TOKEN)
    expect(stored?.limitedApiKeys).toEqual([
      {
        _id: expect.anything(),
        keyHash: expect.any(String),
        limit: 'tables',
        createdAt: expect.any(Date),
      },
    ])
    const [{ _id, keyHash }] = stored!.limitedApiKeys!
    expect(String(_id)).toBe(id)
    await expect(bcrypt.compare(key, keyHash)).resolves.toBe(true)
    expect(JSON.stringify(stored)).not.toContain(key.split('_')[3])
    // bcrypt ignores what comes after 72 bytes.
    expect(Buffer.byteLength(key)).toBeLessThanOrEqual(72)
  })

  it('should list keys without the keys or their hashes', async () => {
    const { id, key } = await create()

    const output = (await runApiKeysCommand(['list', EMAIL])).join('\n')

    expect(output).toContain(
      'full  full access, platform  created 2026-01-02T00:00:00.000Z',
    )
    expect(output).toMatch(new RegExp(`${id}  limited to tables  created 20`))
    expect(output).not.toContain(key)
    expect(output).not.toContain(API_TOKEN.keyHash)
    expect(output).not.toContain(
      (await getStored())!.limitedApiKeys![0].keyHash,
    )
  })

  it('should revoke one limited key and leave the others alone', async () => {
    const first = await create()
    const second = await create()

    await runApiKeysCommand(['revoke', EMAIL, first.id])

    const stored = await getStored()
    expect(stored?.limitedApiKeys?.map(({ _id }) => String(_id))).toEqual([
      second.id,
    ])
    expect(stored?.apiToken).toMatchObject(API_TOKEN)
  })

  it('should revoke the full key and leave limited keys alone', async () => {
    await create()

    await runApiKeysCommand(['revoke', EMAIL, 'full'])

    const stored = await getStored()
    expect(stored?.apiToken).toBeUndefined()
    expect(stored?.limitedApiKeys).toHaveLength(1)
  })

  it.each([
    [[]],
    [['list']],
    [['create', EMAIL, 'extra']],
    [['revoke', EMAIL]],
    [['revoke', EMAIL, 'full', 'extra']],
    [['delete', EMAIL]],
    [['create', 'nobody@test.gov.sg']],
    [['revoke', EMAIL, 'unknown']],
  ])('should change nothing for %j', async (args) => {
    const before = await getStored()

    await expect(runApiKeysCommand(args)).rejects.toThrow()

    await expect(getStored()).resolves.toEqual(before)
  })

  it('should not connect to a database that it was not told to use', async () => {
    const connect = jest.spyOn(mongoose, 'connect')
    process.env.DB_HOST = 'mongodb://127.0.0.1:1/other'

    await expect(main()).rejects.toThrow('API_KEYS_DB_URI')

    expect(connect).not.toHaveBeenCalled()
    delete process.env.DB_HOST
    connect.mockRestore()
  })
})
