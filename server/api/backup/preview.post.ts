import {eq} from 'drizzle-orm'
import {parseWorkspaceBackup} from '../../../app/utils/backup'
import {useDb} from '../../db'
import {clients, jobs, money} from '../../db/schema'
import {can} from '../../utils/access'
import {requireActor} from '../../utils/session'

export default defineEventHandler(async (event) => {
    const actor = await requireActor(event)
    if (!can(actor.membership.role, 'import.write', actor.membership)) {
        throw createError({statusCode: 403, statusMessage: 'forbidden'})
    }
    const body = await readBody(event) as {raw?: string}
    let parsed
    try {
        parsed = parseWorkspaceBackup(String(body.raw || ''))
    }
    catch (error) {
        throw createError({statusCode: 400, statusMessage: error instanceof Error ? error.message : 'invalid_json'})
    }
    const db = await useDb()
    const existingClients = await db.select().from(clients).where(eq(clients.workshopId, actor.workshop.id))
    const existingJobs = await db.select().from(jobs).where(eq(jobs.workshopId, actor.workshop.id))
    const existingMoney = await db.select().from(money).where(eq(money.workshopId, actor.workshop.id))
    const clientIds = new Set(existingClients.map(row => row.id))
    const jobIds = new Set(existingJobs.map(row => row.id))
    const moneyIds = new Set(existingMoney.map(row => row.id))
    return {
        workshopId: actor.workshop.id,
        incoming: {
            clients: parsed.clients.length,
            jobs: parsed.jobs.length,
            money: parsed.money.length,
        },
        current: {
            clients: existingClients.length,
            jobs: existingJobs.length,
            money: existingMoney.length,
        },
        duplicates: {
            clients: parsed.clients.filter(row => clientIds.has(row.id)).length,
            jobs: parsed.jobs.filter(row => jobIds.has(row.id)).length,
            money: parsed.money.filter(row => moneyIds.has(row.id)).length,
        },
        note: 'Текущая база не изменяется до подтверждения импорта.',
    }
})
