import type {MoneyRow} from '../stores/workspace'
import {shiftIso, todayIso} from './id'

export function cashTotals(rows: MoneyRow[]) {
    let payments = 0, other = 0, expenses = 0, count = 0
    for (const row of rows) {
        if (row.kind === 'out') expenses += row.amount
        else if (row.jobId) {
            payments += row.amount
            count++
        }
        else other += row.amount
    }
    return {payments, other, expenses, count, net: payments + other - expenses}
}

export function cashTimeline(rows: MoneyRow[], period: 'week' | 'month' | 'all', today = todayIso()) {
    const groups = new Map<string, MoneyRow[]>()
    if (period === 'week') {
        for (let i = -6; i <= 0; i++) groups.set(shiftIso(i, new Date(today + 'T12:00:00Z')), [])
    }
    if (period === 'month') {
        const [year, month] = today.split('-').map(Number)
        const days = new Date(Date.UTC(year!, month!, 0)).getUTCDate()
        for (let i = 1; i <= days; i++) groups.set(today.slice(0,8) + String(i).padStart(2,'0'), [])
    }
    for (const row of rows) {
        const key = period === 'all' ? row.at.slice(0,7) : row.at
        if (!groups.has(key)) groups.set(key, [])
        groups.get(key)!.push(row)
    }
    return [...groups.entries()].sort(([a],[b]) => a.localeCompare(b)).map(([key, entries]) => ({
        key, ...cashTotals(entries), size:entries.length,
    }))
}
