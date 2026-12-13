import {eq} from 'drizzle-orm'
import {useDb} from '../../db'
import {memberships, users, workshops} from '../../db/schema'
import {verifyPassword} from '../../utils/password'
import {createSession, setSessionCookie} from '../../utils/session'

const hits = new Map<string, {n: number; t: number}>()

function rateLimit(ip: string) {
    const now = Date.now()
    const row = hits.get(ip)
    if (!row || now - row.t > 15 * 60_000) {
        hits.set(ip, {n: 1, t: now})
        return
    }
    row.n += 1
    if (row.n > 20) throw createError({statusCode: 429, statusMessage: 'too_many_attempts'})
}

export default defineEventHandler(async (event) => {
    rateLimit(getRequestIP(event, {xForwardedFor: true}) || 'local')
    const body = await readBody(event) as Record<string, unknown>
    const email = String(body.email || '').trim().toLowerCase()
    const password = String(body.password || '')
    const db = await useDb()
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
        throw createError({statusCode: 401, statusMessage: 'bad_credentials'})
    }
    const [membership] = await db.select().from(memberships).where(eq(memberships.userId, user.id)).limit(1)
    if (!membership) throw createError({statusCode: 403, statusMessage: 'no_workshop'})
    const [workshop] = await db.select().from(workshops).where(eq(workshops.id, membership.workshopId)).limit(1)
    const session = await createSession(user.id, membership.workshopId)
    setSessionCookie(event, session.id, session.expiresAt)
    return {
        user: {id: user.id, email: user.email, name: user.name},
        workshop: workshop ? {id: workshop.id, name: workshop.name, isDemo: workshop.isDemo} : null,
        role: membership.role,
    }
})
