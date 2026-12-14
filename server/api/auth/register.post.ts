import {eq} from 'drizzle-orm'
import {useDb} from '../../db'
import {memberships, users, workshops} from '../../db/schema'
import {createId} from '../../utils/id'
import {hashPassword} from '../../utils/password'
import {clientIp, rateLimit} from '../../utils/rateLimit'
import {createSession, setSessionCookie, writeAudit} from '../../utils/session'

function cleanEmail(value: unknown) {
    return String(value || '').trim().toLowerCase()
}

export default defineEventHandler(async (event) => {
    rateLimit('register', clientIp(event), 10, 60 * 60_000)
    const body = await readBody(event) as Record<string, unknown>
    const email = cleanEmail(body.email)
    const name = String(body.name || '').trim().slice(0, 80)
    const shop = String(body.shop || '').trim().slice(0, 80) || 'Мастерская'
    const password = String(body.password || '')
    if (!email.includes('@') || password.length < 8 || !name) {
        throw createError({statusCode: 400, statusMessage: 'invalid_input'})
    }

    const db = await useDb()
    const existing = await db.select({id: users.id}).from(users).where(eq(users.email, email)).limit(1)
    if (existing.length) throw createError({statusCode: 409, statusMessage: 'email_taken'})

    const now = new Date()
    const userId = createId('u')
    const workshopId = createId('w')
    await db.insert(users).values({
        id: userId,
        email,
        name,
        passwordHash: await hashPassword(password),
        createdAt: now,
    })
    await db.insert(workshops).values({
        id: workshopId,
        name: shop,
        isDemo: false,
        createdAt: now,
    })
    await db.insert(memberships).values({
        id: createId('mb'),
        workshopId,
        userId,
        role: 'owner',
        canFinance: true,
        createdAt: now,
    })
    const session = await createSession(userId, workshopId)
    setSessionCookie(event, session.id, session.expiresAt)
    await writeAudit(workshopId, userId, 'register', 'workshop', workshopId)
    return {user: {id: userId, email, name}, workshop: {id: workshopId, name: shop, isDemo: false}, role: 'owner'}
})
