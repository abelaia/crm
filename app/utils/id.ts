export function createId(prefix: string) {
    return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`
}

export function todayIso() {
    return new Date().toISOString().slice(0, 10)
}

export function shiftIso(days: number, from = new Date()) {
    const d = new Date(from)
    d.setDate(d.getDate() + days)
    return d.toISOString().slice(0, 10)
}
