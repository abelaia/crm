import {todayIso} from '@/utils/id'

export function parseIso(iso: string) {
    if (!iso) return null
    const d = new Date(`${iso}T12:00:00`)
    return Number.isNaN(d.getTime()) ? null : d
}

export function isOverdue(iso: string, done = false) {
    if (done || !iso) return false
    const due = parseIso(iso)
    if (!due) return false
    const today = parseIso(todayIso())
    return !!today && due < today
}

export function isDueSoon(iso: string, done = false, withinDays = 3) {
    if (done || !iso) return false
    const due = parseIso(iso)
    if (!due) return false
    const today = parseIso(todayIso())
    if (!today) return false
    const limit = new Date(today)
    limit.setDate(limit.getDate() + withinDays)
    return due >= today && due <= limit
}

export function compareIso(a: string, b: string) {
    return a.localeCompare(b)
}

export function inMoneyPeriod(at: string, period: 'month' | 'week' | 'all') {
    if (period === 'all') return true
    const date = parseIso(at)
    if (!date) return false
    const now = new Date()
    if (period === 'month') {
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    }
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)
    start.setDate(start.getDate() - 6)
    return date >= start && date <= new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
}