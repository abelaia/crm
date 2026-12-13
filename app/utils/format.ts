const moneyFmt = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
})

const dayFmt = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
})

export function formatMoney(value: number) {
    return moneyFmt.format(value || 0)
}

export function formatDay(iso: string) {
    if (!iso) return '—'
    return dayFmt.format(new Date(iso))
}

export function todayLabel() {
    return new Intl.DateTimeFormat('ru-RU', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    }).format(new Date())
}

export function parseAmount(raw: string | number) {
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0
    const cleaned = raw.replace(/\s/g, '').replace(',', '.')
    const value = Number(cleaned)
    return Number.isFinite(value) ? value : 0
}
