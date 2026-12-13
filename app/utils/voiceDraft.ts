import {shiftIso, todayIso} from '@/utils/id'

const WEEKDAYS: Record<string, number> = {
    воскресенье: 0,
    понедельник: 1,
    вторник: 2,
    среду: 3,
    среда: 3,
    четверг: 4,
    пятницу: 5,
    пятница: 5,
    субботу: 6,
    суббота: 6,
}

function nextWeekday(name: string, from = new Date()) {
    const want = WEEKDAYS[name]
    if (want == null) return todayIso()
    const date = new Date(from)
    const delta = (want - date.getDay() + 7) % 7 || 7
    return shiftIso(delta, date)
}

const NUM: Record<string, number> = {
    один: 1, одна: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5,
    шесть: 6, семь: 7, восемь: 8, девять: 9, десять: 10, одиннадцать: 11,
    двенадцать: 12, тринадцать: 13, четырнадцать: 14, пятнадцать: 15,
    десяти: 10, девяти: 9, восьми: 8, семи: 7, шести: 6, пяти: 5, четырём: 4, трём: 3, двум: 2,
}

function parseMoney(raw: string) {
    const digits = Number(raw.replace(/[^\d]/g, ''))
    if (digits) {
        if (/тысяч|тыс/.test(raw) && digits < 1000) return digits * 1000
        return digits
    }
    for (const [word, n] of Object.entries(NUM)) {
        if (raw.includes(word) && /тысяч|тыс/.test(raw)) return n * 1000
        if (raw === word) return n
    }
    return 0
}

export function parseVoiceDraft(text: string) {
    const source = text.trim()
    const lower = source.toLowerCase()
    const weekday = Object.keys(WEEKDAYS).find(day => lower.includes(day))
    const hourMatch = lower.match(/к\s+(\d{1,2})/) || lower.match(/в\s+(\d{1,2})/)
    const hourWord = Object.entries(NUM).find(([word]) => lower.includes(`к ${word}`) || lower.includes(`в ${word}`))
    const hour = hourMatch ? Number(hourMatch[1]) : hourWord ? hourWord[1] : null
    const prepayMatch = lower.match(/предоплат[аые]\s+([а-яё\d\s]+тысяч|[а-яё\d\s]+тыс|[\d\s]+)/)
    const nameMatch = source.match(/запиши\s+([А-Яа-яЁёA-Za-z-]+)/i)
    const carMatch = source.match(/(BMW|Bmw|bmw|Toyota|Audi|Mercedes|VW|Lada|Kia|Hyundai|Porsche)[^,]{0,24}/)
    const serviceMatch = lower.includes('рул')
        ? 'Перетяжка руля'
        : lower.includes('сиден')
            ? 'Перетяжка сидений'
            : ''

    const thousandBits = [...lower.matchAll(/((?:[а-яё]+|\d+)\s+тысяч)/g)].map(item => parseMoney(item[1]))
    const amount = thousandBits[0] || 0
    const prepay = prepayMatch ? parseMoney(prepayMatch[1]) : (thousandBits[1] || 0)

    return {
        clientHint: nameMatch?.[1] || '',
        title: serviceMatch || source.slice(0, 80),
        vehicleHint: carMatch?.[0] || '',
        due: weekday ? nextWeekday(weekday) : todayIso(),
        hour,
        amount,
        prepay,
        needsClientChoice: false,
        needsConfirmPayment: Boolean(prepay),
        raw: source,
    }
}

function stem(value: string) {
    return value.toLowerCase().replace(/[аяуюыиеё]$/i, '').slice(0, 5)
}

export function resolveClientHint<T extends {id: string; name: string}>(clients: T[], hint: string) {
    if (!hint) return {matches: [] as T[], needsChoice: false}
    const q = stem(hint)
    const matches = clients.filter(client => stem(client.name.split(' ')[0] || '').startsWith(q) || client.name.toLowerCase().includes(hint.toLowerCase()))
    return {matches, needsChoice: matches.length !== 1}
}
