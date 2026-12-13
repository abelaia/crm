import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {drizzle as drizzlePg} from 'drizzle-orm/postgres-js'
import {drizzle as drizzlePglite} from 'drizzle-orm/pglite'
import postgres from 'postgres'
import * as schema from './schema'
import {ensureSchema} from './ensure'

export type Db = Awaited<ReturnType<typeof createDb>>

let cached: Promise<Db> | null = null

async function createDb() {
    const url = process.env.DATABASE_URL
    if (url) {
        const client = postgres(url, {max: 4})
        const db = drizzlePg(client, {schema})
        await ensureSchema(db)
        return db
    }

    await mkdir(join(process.cwd(), '.data'), {recursive: true})
    const {PGlite} = await import('@electric-sql/pglite')
    const pglite = new PGlite(join(process.cwd(), '.data', 'naryad'))
    const db = drizzlePglite(pglite, {schema})
    await ensureSchema(db)
    return db
}

export function useDb() {
    if (!cached) cached = createDb()
    return cached
}
