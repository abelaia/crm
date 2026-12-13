import {describe, expect, it} from 'vitest'
import {estimateTotals, snapshotEstimate} from '../app/utils/estimateMath'

describe('0.2 estimate snapshot', () => {
    const lines = [
        {id: 'e1', kind: 'work' as const, title: 'Пошив', qty: 2, price: 5_000},
        {id: 'e2', kind: 'material' as const, title: 'Кожа', qty: 1, price: 8_000},
    ]

    it('totals 16 200 with 10% discount', () => {
        expect(estimateTotals(lines, 10)).toEqual({
            subtotal: 18_000,
            discountPercent: 10,
            discountAmount: 1_800,
            total: 16_200,
        })
    })

    it('keeps line qty, prices and discount in the snapshot', () => {
        const snap = snapshotEstimate({
            title: 'Салон',
            discountPercent: 10,
            lines,
            createdAt: '2026-12-13',
        })
        expect(snap.lines).toHaveLength(2)
        expect(snap.lines[0]).toMatchObject({title: 'Пошив', qty: 2, price: 5_000, sum: 10_000})
        expect(snap.lines[1]).toMatchObject({title: 'Кожа', qty: 1, price: 8_000, sum: 8_000})
        expect(snap.total).toBe(16_200)
        expect(snap.discountPercent).toBe(10)
    })

    it('does not invent prices for empty titles', () => {
        const snap = snapshotEstimate({
            title: 'Черновик',
            discountPercent: 0,
            lines: [{id: 'e0', kind: 'work', title: '  ', qty: 3, price: 100}],
            createdAt: '2026-12-13',
        })
        expect(snap.lines).toHaveLength(0)
        expect(snap.total).toBe(0)
    })
})