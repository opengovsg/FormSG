import bcrypt from 'bcrypt'
import { randomBytes } from 'crypto'
import mongoose, { Types } from 'mongoose'

import getUserModel from '../app/models/user.server.model'
import { ApiKeyLimit, FULL_API_KEY_ID } from '../types'

const USAGE = `Creates, lists and revokes the API keys of an account.

  create <account email>            Make a key that is limited to Tables. It is shown once.
  list <account email>              Show the keys, without the keys themselves.
  revoke <account email> <key ID>   Stop a key from the next request on.

Set API_KEYS_DB_URI to the address of the database. There is no default.`

const SALT_ROUNDS = 10
// bcrypt reads 72 bytes, and the longest key has 71 of them.
const SECRET_BYTES = 27

const findAccount = async (email: string) => {
  const account = await getUserModel(mongoose)
    .findOne({ email: email.toLowerCase() })
    .select('apiToken limitedApiKeys')
    .exec()
  if (!account) throw new Error(`There is no account ${email}`)
  return account
}

const create = async (email: string): Promise<string[]> => {
  const account = await findAccount(email)
  const _id = new Types.ObjectId()
  const limit = ApiKeyLimit.Tables
  const secret = randomBytes(SECRET_BYTES).toString('base64')
  const key = `${limit}_v1_${account._id}_${secret}`
  const keyHash = await bcrypt.hash(key, SALT_ROUNDS)
  await getUserModel(mongoose).updateOne(
    { _id: account._id },
    {
      $push: { limitedApiKeys: { _id, keyHash, limit, createdAt: new Date() } },
    },
  )
  return [`Key ID: ${_id}`, `Key, shown only now: ${key}`]
}

const list = async (email: string): Promise<string[]> => {
  const { apiToken, limitedApiKeys = [] } = await findAccount(email)
  const describe = (id: string, access: string, createdAt?: Date) =>
    `${id}  ${access}  created ${createdAt?.toISOString() ?? 'unknown'}`
  const keys = [
    ...(apiToken?.keyHash
      ? [
          describe(
            FULL_API_KEY_ID,
            `full access${apiToken.isPlatform ? ', platform' : ''}`,
            apiToken.createdAt,
          ),
        ]
      : []),
    ...limitedApiKeys.map(({ _id, limit, createdAt }) =>
      describe(String(_id), `limited to ${limit}`, createdAt),
    ),
  ]
  return keys.length ? keys : ['This account has no keys']
}

const revoke = async (email: string, id: string): Promise<string[]> => {
  const { _id, apiToken, limitedApiKeys = [] } = await findAccount(email)
  const isFull = id === FULL_API_KEY_ID
  const exists = isFull
    ? !!apiToken?.keyHash
    : limitedApiKeys.some((key) => String(key._id) === id)
  if (!exists) throw new Error(`${email} has no key ${id}`)
  await getUserModel(mongoose).updateOne(
    { _id },
    isFull
      ? { $unset: { apiToken: 1 } }
      : { $pull: { limitedApiKeys: { _id: new Types.ObjectId(id) } } },
  )
  return [`Revoked ${id}`]
}

/** Runs one command on the database that mongoose is connected to. */
export const runApiKeysCommand = async (args: string[]): Promise<string[]> => {
  const [command, email, id, ...rest] = args
  if (email && !rest.length) {
    if (command === 'create' && !id) return create(email)
    if (command === 'list' && !id) return list(email)
    if (command === 'revoke' && id) return revoke(email, id)
  }
  throw new Error(USAGE)
}

export const main = async () => {
  const uri = process.env.API_KEYS_DB_URI
  if (!uri) throw new Error(USAGE)
  await mongoose.connect(uri, { autoIndex: false, autoCreate: false })
  try {
    const { host, name } = mongoose.connection
    console.error(`Database ${name} on ${host}`)
    console.log((await runApiKeysCommand(process.argv.slice(2))).join('\n'))
  } finally {
    await mongoose.disconnect()
  }
}

if (require.main === module) {
  main().catch((error: Error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
