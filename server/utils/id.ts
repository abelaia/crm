export function createId(prefix: string) {
    return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`
}

export function todayIso() {
    return new Date().toISOString().slice(0, 10)
}
