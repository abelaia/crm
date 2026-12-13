import {eq} from 'drizzle-orm'
import {useDb} from '../../db'
import {sessions} from '../../db/schema'
import {SESSION_COOKIE, clearSessionCookie} from '../../utils/session'

export default defineEventHandler(async (event) => {
    const token = getCookie(event, SESSION_COOKIE)
    if (token) {
        const db = await useDb()
        await db.delete(sessions).where(eq(sessions.id, token))
    }
    clearSessionCookie(event)
    return {ok: true}
})
