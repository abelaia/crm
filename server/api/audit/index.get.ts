import {desc, eq} from 'drizzle-orm'
import {useDb} from '../../db'
import {auditLog} from '../../db/schema'
import {can} from '../../utils/access'
import {requireActor} from '../../utils/session'

export default defineEventHandler(async (event) => {
    const actor = await requireActor(event)
    if (!can(actor.membership.role, 'audit.read', actor.membership)) {
        throw createError({statusCode: 403, statusMessage: 'forbidden'})
    }
    const db = await useDb()
    return db.select().from(auditLog)
        .where(eq(auditLog.workshopId, actor.workshop.id))
        .orderBy(desc(auditLog.at))
        .limit(100)
})
