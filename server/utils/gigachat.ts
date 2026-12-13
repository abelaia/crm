import {randomUUID} from 'node:crypto'

const OAUTH = 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth'
const CHAT = 'https://api.giga.chat/v1/chat/completions'

let cached: {token: string; expiresAt: number} | null = null

function authKey() {
    const fromEnv = process.env.GIGACHAT_AUTH_KEY || process.env.NUXT_GIGACHAT_AUTH_KEY || ''
    if (fromEnv) return fromEnv
    try {
        return String(useRuntimeConfig().gigachatAuthKey || '')
    }
    catch {
        return ''
    }
}

export function gigachatConfigured() {
    return Boolean(authKey())
}

async function accessToken() {
    if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token
    const key = authKey()
    if (!key) throw createError({statusCode: 503, statusMessage: 'gigachat_not_configured'})
    const scope = process.env.GIGACHAT_SCOPE || 'GIGACHAT_API_PERS'
    const response = await fetch(OAUTH, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
            RqUID: randomUUID(),
            Authorization: `Basic ${key}`,
        },
        body: new URLSearchParams({scope}),
    })
    if (!response.ok) {
        throw createError({statusCode: 502, statusMessage: 'gigachat_oauth_failed'})
    }
    const body = await response.json() as {access_token?: string; expires_at?: number}
    if (!body.access_token) throw createError({statusCode: 502, statusMessage: 'gigachat_oauth_failed'})
    const expiresAt = typeof body.expires_at === 'number'
        ? (body.expires_at < 10_000_000_000 ? body.expires_at * 1000 : body.expires_at)
        : Date.now() + 25 * 60_000
    cached = {token: body.access_token, expiresAt}
    return cached.token
}

export async function gigachatChat(messages: {role: 'system' | 'user' | 'assistant'; content: string}[]) {
    const token = await accessToken()
    const response = await fetch(CHAT, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify({
            model: 'GigaChat',
            messages,
            stream: false,
            n: 1,
        }),
    })
    if (!response.ok) {
        throw createError({statusCode: 502, statusMessage: 'gigachat_chat_failed'})
    }
    const body = await response.json() as {choices?: {message?: {content?: string}}[]}
    return body.choices?.[0]?.message?.content?.trim() || ''
}

export function parseAssistantPayload(raw: string) {
    const match = raw.match(/\{[\s\S]*\}/)
    if (!match) return {reply: raw, draftJob: null as null | Record<string, unknown>, draftMessage: null as string | null}
    try {
        const parsed = JSON.parse(match[0]) as Record<string, unknown>
        return {
            reply: String(parsed.reply || raw),
            draftJob: parsed.draftJob && typeof parsed.draftJob === 'object' ? parsed.draftJob as Record<string, unknown> : null,
            draftMessage: parsed.draftMessage ? String(parsed.draftMessage) : null,
        }
    }
    catch {
        return {reply: raw, draftJob: null, draftMessage: null}
    }
}
