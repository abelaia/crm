import {and, eq} from 'drizzle-orm'
import {paidTowardJob, paymentFitsJob} from '../../../app/utils/settlement'
import {useDb} from '../../db'
import {idempotencyKeys, jobs, money} from '../../db/schema'
import {can} from '../../utils/access'
import {createId, todayIso} from '../../utils/id'
import {requireActor, writeAudit} from '../../utils/session'
import {assertClientInWorkshop} from '../../utils/tenant'

function isUniqueViolation(error: unknown) {
    const code = (error as {code?: string})?.code
    const message = String((error as {message?: string})?.message || '')
    return code === '23505' || /unique|duplicate/i.test(message)
}

export default defineEventHandler(async (event) => {
    const actor = await requireActor(event)
    if (!can(actor.membership.role, 'finance.write', actor.membership)) {
        throw createError({statusCode: 403, statusMessage: 'forbidden'})
    }
    const key = (getHeader(event, 'idempotency-key') || '').slice(0, 80)
    const db = await useDb()

    const body = await readBody(event) as Record<string, unknown>
    const label = String(body.label || '').trim().slice(0, 160)
    const amount = Math.max(0, Math.round(Number(body.amount) || 0))
    const kind = body.kind === 'out' ? 'out' : 'in'
    if (!label || !amount) throw createError({statusCode: 400, statusMessage: 'invalid_input'})
    const jobId = body.jobId ? String(body.jobId) : null
    const clientId = body.clientId ? String(body.clientId) : null
    if (clientId) await assertClientInWorkshop(actor.workshop.id, clientId)

    if (kind === 'in' && jobId) {
        const [job] = await db.select().from(jobs).where(and(
            eq(jobs.id, jobId),
            eq(jobs.workshopId, actor.workshop.id),
        )).limit(1)
        if (!job) throw createError({statusCode: 400, statusMessage: 'unknown_job'})
        const related = await db.select().from(money).where(and(
            eq(money.workshopId, actor.workshop.id),
            eq(money.jobId, jobId),
        ))
        const already = paidTowardJob(related, jobId)
        if (!paymentFitsJob(job.amount, already, amount)) {
            throw createError({statusCode: 400, statusMessage: 'overpay'})
        }
    }

    const row = {
        id: createId('m'),
        workshopId: actor.workshop.id,
        label,
        kind,
        amount,
        at: String(body.at || todayIso()),
        jobId,
        clientId,
        createdAt: new Date(),
    }

    if (!key) {
        await db.insert(money).values(row)
        await writeAudit(actor.workshop.id, actor.user.id, 'money.create', 'money', row.id)
        return {duplicate: false, row}
    }

    try {
        await db.transaction(async (tx) => {
            await tx.insert(idempotencyKeys).values({
                id: createId('k'),
                workshopId: actor.workshop.id,
                key,
                entityId: row.id,
                createdAt: new Date(),
            })
            await tx.insert(money).values(row)
        })
    }
    catch (error) {
        if (!isUniqueViolation(error)) throw error
        const [hit] = await db.select().from(idempotencyKeys).where(and(
            eq(idempotencyKeys.workshopId, actor.workshop.id),
            eq(idempotencyKeys.key, key),
        )).limit(1)
        if (!hit) throw error
        const [existing] = await db.select().from(money).where(eq(money.id, hit.entityId)).limit(1)
        return {duplicate: true, row: existing || null}
    }

    await writeAudit(actor.workshop.id, actor.user.id, 'money.create', 'money', row.id)
    return {duplicate: false, row}
})
