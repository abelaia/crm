import {eq} from 'drizzle-orm'
import {useDb} from '../../db'
import {jobs} from '../../db/schema'
import {can} from '../../utils/access'
import {requireActor} from '../../utils/session'

export default defineEventHandler(async (event) => {
    const actor = await requireActor(event)
    if (!can(actor.membership.role, 'jobs.read', actor.membership)) {
        throw createError({statusCode: 403, statusMessage: 'forbidden'})
    }
    const db = await useDb()
    const rows = await db.select().from(jobs).where(eq(jobs.workshopId, actor.workshop.id))
    if (actor.membership.role === 'master') {
        return rows.filter(row => !row.assigneeId || row.assigneeId === actor.user.id)
    }
    return rows
})
