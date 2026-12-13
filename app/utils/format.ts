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
    return moneyFmt.format(value)
}

export function formatDay(iso: string) {
    return dayFmt.format(new Date(iso))
}

export function todayLabel() {
    return new Intl.DateTimeFormat('ru-RU', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    }).format(new Date())
}
