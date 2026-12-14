import {useDb} from '../../db'
import {jobs} from '../../db/schema'
import {can} from '../../utils/access'
import {createId, todayIso} from '../../utils/id'
import {requireActor, writeAudit} from '../../utils/session'
import {assertClientInWorkshop, assertMemberInWorkshop, assertVehicleInWorkshop} from '../../utils/tenant'

export default defineEventHandler(async (event) => {
    const actor = await requireActor(event)
    if (!can(actor.membership.role, 'jobs.write', actor.membership)) {
        throw createError({statusCode: 403, statusMessage: 'forbidden'})
    }
    const body = await readBody(event) as Record<string, unknown>
    const title = String(body.title || '').trim().slice(0, 160)
    const clientId = String(body.clientId || '')
    if (!title || !clientId) throw createError({statusCode: 400, statusMessage: 'invalid_input'})

    await assertClientInWorkshop(actor.workshop.id, clientId)

    const vehicleId = body.vehicleId ? String(body.vehicleId) : null
    if (vehicleId) await assertVehicleInWorkshop(actor.workshop.id, vehicleId, clientId)

    let assigneeId: string | null = null
    if (body.assigneeId != null && body.assigneeId !== '') {
        if (!can(actor.membership.role, 'jobs.assign', actor.membership)) {
            throw createError({statusCode: 403, statusMessage: 'forbidden'})
        }
        assigneeId = String(body.assigneeId)
        await assertMemberInWorkshop(actor.workshop.id, assigneeId)
    }

    const now = new Date()
    const row = {
        id: createId('j'),
        workshopId: actor.workshop.id,
        clientId,
        vehicleId,
        assigneeId,
        title,
        status: String(body.status || 'new'),
        processKind: String(body.processKind || 'universal'),
        stage: String(body.stage || 'intake'),
        amount: Math.max(0, Math.round(Number(body.amount) || 0)),
        due: String(body.due || todayIso()),
        materials: String(body.materials || '').slice(0, 800),
        estimate: body.estimate ?? null,
        costs: body.costs ?? null,
        version: 1,
        createdAt: todayIso(),
        updatedAt: now,
    }
    const db = await useDb()
    await db.insert(jobs).values(row)
    await writeAudit(actor.workshop.id, actor.user.id, 'job.create', 'job', row.id)
    return row
})
