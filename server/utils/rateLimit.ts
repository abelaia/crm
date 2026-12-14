import type {H3Event} from 'h3'

type Bucket = {n: number; t: number}

const buckets = new Map<string, Bucket>()

/** Socket IP by default. Set TRUST_PROXY=1 only behind a reverse proxy that overwrites X-Forwarded-For. */
export function clientIp(event: H3Event) {
    const trust = process.env.TRUST_PROXY === '1' || process.env.NUXT_TRUST_PROXY === '1'
    return getRequestIP(event, {xForwardedFor: trust}) || 'local'
}

export function rateLimit(scope: string, ip: string, max: number, windowMs: number) {
    const key = `${scope}:${ip}`
    const now = Date.now()
    const row = buckets.get(key)
    if (!row || now - row.t > windowMs) {
        buckets.set(key, {n: 1, t: now})
        return
    }
    row.n += 1
    if (row.n > max) throw createError({statusCode: 429, statusMessage: 'too_many_attempts'})
}
