import {and, eq} from 'drizzle-orm'
import {parseWorkspaceBackup} from '../../../app/utils/backup'
import {useDb} from '../../db'
import {clients, jobs, money} from '../../db/schema'
import {can} from '../../utils/access'
import {requireActor, writeAudit} from '../../utils/session'

export default defineEventHandler(async (event) => {
    const actor = await requireActor(event)
    if (!can(actor.membership.role, 'import.write', actor.membership)) {
        throw createError({statusCode: 403, statusMessage: 'forbidden'})
    }
    const body = await readBody(event) as {raw?: string; confirm?: boolean}
    if (!body.confirm) throw createError({statusCode: 400, statusMessage: 'need_confirm'})
    let parsed
    try {
        parsed = parseWorkspaceBackup(String(body.raw || ''))
    }
    catch (error) {
        throw createError({statusCode: 400, statusMessage: error instanceof Error ? error.message : 'invalid_json'})
    }
    const db = await useDb()
    const workshopId = actor.workshop.id
    const now = new Date()
    let inserted = {clients: 0, jobs: 0, money: 0}
    let skipped = {clients: 0, jobs: 0, money: 0}

    for (const row of parsed.clients) {
        const [hit] = await db.select({id: clients.id}).from(clients).where(and(eq(clients.workshopId, workshopId), eq(clients.id, row.id))).limit(1)
        if (hit) {
            skipped.clients += 1
            continue
        }
        await db.insert(clients).values({
            id: row.id,
            workshopId,
            name: row.name,
            phone: row.phone,
            note: row.note,
            updatedAt: now,
        })
        inserted.clients += 1
    }
    for (const row of parsed.jobs) {
        const [hit] = await db.select({id: jobs.id}).from(jobs).where(and(eq(jobs.workshopId, workshopId), eq(jobs.id, row.id))).limit(1)
        if (hit) {
            skipped.jobs += 1
            continue
        }
        await db.insert(jobs).values({
            id: row.id,
            workshopId,
            clientId: row.clientId,
            title: row.title,
            status: row.status,
            amount: row.amount,
            due: row.due,
            materials: row.materials,
            estimate: row.estimate ?? null,
            version: 1,
            createdAt: row.createdAt,
            updatedAt: now,
        })
        inserted.jobs += 1
    }
    for (const row of parsed.money) {
        const [hit] = await db.select({id: money.id}).from(money).where(and(eq(money.workshopId, workshopId), eq(money.id, row.id))).limit(1)
        if (hit) {
            skipped.money += 1
            continue
        }
        await db.insert(money).values({
            id: row.id,
            workshopId,
            label: row.label,
            kind: row.kind,
            amount: row.amount,
            at: row.at,
            jobId: row.jobId ?? null,
            clientId: row.clientId ?? null,
            createdAt: now,
        })
        inserted.money += 1
    }

    await writeAudit(workshopId, actor.user.id, 'backup.import', 'workshop', workshopId, {inserted, skipped})
    return {inserted, skipped, originalUntouched: true}
})
