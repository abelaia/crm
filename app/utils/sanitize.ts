const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g

export function sanitizeText(value: string, maxLen: number) {
    return value.replace(CONTROL, '').trim().slice(0, maxLen)
}

export function sanitizePhone(value: string) {
    return sanitizeText(value, 40).replace(/[^\d+\s()-]/g, '').slice(0, 40)
}

export function clampAmount(value: unknown, max = 99_999_999) {
    const n = typeof value === 'number' ? value : Number(value)
    if (!Number.isFinite(n)) return 0
    return Math.min(max, Math.max(0, Math.round(n)))
}

/** Seed ids (`c1`) and generated (`c_ab12cd`) — prefix then digit or underscore. */
export function isSafeId(value: unknown, prefix?: string) {
    if (typeof value !== 'string') return false
    if (value.length < 2 || value.length > 64) return false
    if (!/^[a-z][a-z0-9_]*$/i.test(value)) return false
    if (!prefix) return true
    return new RegExp(`^${prefix}(?:_[a-z0-9]+|[0-9][a-z0-9_]*)$`, 'i').test(value)
}

export function sanitizeHttpUrl(value: string) {
    const trimmed = sanitizeText(value, 300)
    if (!trimmed) return null
    try {
        const url = new URL(trimmed)
        if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
        return url.href
    }
    catch {
        return null
    }
}

export function parseIsoDate(value: unknown) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
    const d = new Date(`${value}T12:00:00`)
    return Number.isNaN(d.getTime()) ? null : value
}