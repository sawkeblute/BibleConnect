import { createClient, type Client } from '@libsql/client'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

let databasePromise: Promise<Client> | undefined

const schema = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS sessions_token_hash_idx ON sessions(token_hash)',
  `CREATE TABLE IF NOT EXISTS user_data (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    payload TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`
]

export const useDatabase = () => {
  if (databasePromise) return databasePromise

  databasePromise = (async () => {
    const remoteUrl = process.env.TURSO_DATABASE_URL
    const authToken = process.env.TURSO_AUTH_TOKEN
    if (remoteUrl && !authToken) {
      throw createError({ statusCode: 503, statusMessage: 'Account database credentials are incomplete.' })
    }
    if (!remoteUrl && process.env.VERCEL) {
      throw createError({ statusCode: 503, statusMessage: 'Account database is not configured.' })
    }

    const localPath = resolve(process.env.BIBLECONNECT_DB_PATH || '.data/bibleconnect.sqlite')
    if (!remoteUrl) mkdirSync(dirname(localPath), { recursive: true })
    const client = createClient(remoteUrl
      ? { url: remoteUrl, authToken }
      : { url: `file:${localPath}` })

    await client.batch(schema, 'write')
    return client
  })().catch((error) => {
    databasePromise = undefined
    throw error
  })

  return databasePromise
}

export interface DatabaseUser {
  id: string
  email: string
  name: string
  password_hash: string
  role: 'user' | 'admin'
  created_at: string
}
