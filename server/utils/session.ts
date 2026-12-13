import {and, eq} from 'drizzle-orm'
import {randomBytes} from 'node:crypto'
import type {H3Event} from 'h3'
import {auditLog, memberships, sessions, users, workshops} from '../db/schema'
import {useDb} from '../db'
import {createId} from './id'
import type {Role} from './access'
import {isRole} from './access'

export const SESSION_COOKIE = 'naryad.sid'
const SESSION_DAYS = 14

export async function createSession(userId: string, workshopId: string) {
    const db = await useDb()
    const now = new Date()
    const expiresAt = new Date(now.getTime() + SESSION_DAYS * 86400000)
    const id = randomBytes(24).toString('hex')
    await db.insert(sessions).values({
        id,
        userId,
        workshopId,
        expiresAt,
        createdAt: now,
    })
    return {id, expiresAt}
}

export function setSessionCookie(event: H3Event, token: string, expiresAt: Date) {
    setCookie(event, SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        expires: expiresAt,
    })
}

export function clearSessionCookie(event: H3Event) {
    deleteCookie(event, SESSION_COOKIE, {path: '/'})
}

export async function requireActor(event: H3Event) {
    const token = getCookie(event, SESSION_COOKIE)
    if (!token) throw createError({statusCode: 401, statusMessage: 'need_auth'})
    const db = await useDb()
    const [session] = await db.select().from(sessions).where(eq(sessions.id, token)).limit(1)
    if (!session || session.expiresAt.getTime() < Date.now()) {
        throw createError({statusCode: 401, statusMessage: 'need_auth'})
    }
    const [user] = await db.select().from(users).where(eq(users.id, session.userId)).limit(1)
    const [workshop] = await db.select().from(workshops).where(eq(workshops.id, session.workshopId)).limit(1)
    const [membership] = await db.select().from(memberships).where(and(
        eq(memberships.userId, session.userId),
        eq(memberships.workshopId, session.workshopId),
    )).limit(1)
    if (!user || !workshop || !membership || !isRole(membership.role)) {
        throw createError({statusCode: 403, statusMessage: 'forbidden'})
    }
    return {
        session,
        user,
        workshop,
        membership: {...membership, role: membership.role as Role},
    }
}

export async function writeAudit(
    workshopId: string,
    userId: string,
    action: string,
    entity: string,
    entityId = '',
    payload: unknown = null,
) {
    const db = await useDb()
    await db.insert(auditLog).values({
        id: createId('a'),
        workshopId,
        userId,
        action,
        entity,
        entityId,
        at: new Date(),
        payload,
    })
}
