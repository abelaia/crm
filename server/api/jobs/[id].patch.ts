import {and, eq} from 'drizzle-orm'
import {useDb} from '../../db'
import {jobs} from '../../db/schema'
import {can} from '../../utils/access'
import {requireActor, writeAudit} from '../../utils/session'
import {assertMemberInWorkshop, assertVehicleInWorkshop} from '../../utils/tenant'

export default defineEventHandler(async (event) => {
    const actor = await requireActor(event)
    if (!can(actor.membership.role, 'jobs.write', actor.membership)) {
        throw createError({statusCode: 403, statusMessage: 'forbidden'})
    }
    const id = getRouterParam(event, 'id') || ''
    const body = await readBody(event) as Record<string, unknown>
    const expected = Number(body.version)
    const db = await useDb()
    const [current] = await db.select().from(jobs).where(and(
        eq(jobs.id, id),
        eq(jobs.workshopId, actor.workshop.id),
    )).limit(1)
    if (!current) throw createError({statusCode: 404, statusMessage: 'not_found'})
    if (Number.isFinite(expected) && expected !== current.version) {
        throw createError({statusCode: 409, statusMessage: 'version_conflict'})
    }
    if (actor.membership.role === 'master' && current.assigneeId && current.assigneeId !== actor.user.id) {
        throw createError({statusCode: 403, statusMessage: 'forbidden'})
    }

    let vehicleId = current.vehicleId
    if (body.vehicleId !== undefined) {
        vehicleId = body.vehicleId ? String(body.vehicleId) : null
        if (vehicleId) await assertVehicleInWorkshop(actor.workshop.id, vehicleId, current.clientId)
    }

    let assigneeId = current.assigneeId
    if (body.assigneeId !== undefined) {
        if (!can(actor.membership.role, 'jobs.assign', actor.membership)) {
            throw createError({statusCode: 403, statusMessage: 'forbidden'})
        }
        assigneeId = body.assigneeId ? String(body.assigneeId) : null
        if (assigneeId) await assertMemberInWorkshop(actor.workshop.id, assigneeId)
    }

    const next = {
        title: body.title != null ? String(body.title).slice(0, 160) : current.title,
        status: body.status != null ? String(body.status) : current.status,
        stage: body.stage != null ? String(body.stage) : current.stage,
        amount: body.amount != null ? Math.max(0, Math.round(Number(body.amount) || 0)) : current.amount,
        due: body.due != null ? String(body.due) : current.due,
        materials: body.materials != null ? String(body.materials).slice(0, 800) : current.materials,
        vehicleId,
        assigneeId,
        costs: body.costs === undefined ? current.costs : body.costs,
        version: current.version + 1,
        updatedAt: new Date(),
    }
    await db.update(jobs).set(next).where(eq(jobs.id, id))
    await writeAudit(actor.workshop.id, actor.user.id, 'job.update', 'job', id, {version: next.version})
    return {...current, ...next}
})
