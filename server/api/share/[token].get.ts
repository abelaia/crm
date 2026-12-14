import {and, eq} from 'drizzle-orm'
import {paidTowardJob, jobDebt} from '../../../app/utils/settlement'
import {useDb} from '../../db'
import {clients, jobs, money, shareLinks, workshops} from '../../db/schema'

export default defineEventHandler(async (event) => {
    const token = getRouterParam(event, 'token') || ''
    const db = await useDb()
    const [link] = await db.select().from(shareLinks).where(eq(shareLinks.token, token)).limit(1)
    if (!link || link.revoked || link.expiresAt.getTime() < Date.now()) {
        throw createError({statusCode: 404, statusMessage: 'link_expired'})
    }
    const [job] = await db.select().from(jobs).where(and(eq(jobs.id, link.jobId), eq(jobs.workshopId, link.workshopId))).limit(1)
    const [client] = job
        ? await db.select().from(clients).where(and(
            eq(clients.id, job.clientId),
            eq(clients.workshopId, link.workshopId),
        )).limit(1)
        : []
    const [workshop] = await db.select().from(workshops).where(eq(workshops.id, link.workshopId)).limit(1)
    if (!job || !workshop) throw createError({statusCode: 404, statusMessage: 'not_found'})
    const payments = await db.select().from(money).where(and(eq(money.workshopId, link.workshopId), eq(money.jobId, job.id)))
    const paid = paidTowardJob(payments, job.id)
    return {
        shop: workshop.name,
        title: job.title,
        status: job.status,
        stage: job.stage,
        due: job.due,
        amount: job.amount,
        paid,
        debt: jobDebt(job.amount, paid),
        clientName: client?.name || '',
        estimate: job.estimate,
        // never: costs, notes, other jobs, salaries
    }
})
