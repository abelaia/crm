import {describe, expect, it} from 'vitest'
import {
    available,
    isLowStock,
    matchStockQuery,
    preventDoubleWriteoff,
    remnantFits,
    type StockItem,
    type StockLot,
    type StockMove,
} from '../app/utils/stock'
import {periodRevenue, transferDoesNotChangeRevenue, type LedgerLine} from '../app/utils/accounts'

describe('stage 6 stock and cash', () => {
    const lots: StockLot[] = [{id: 'l1', itemId: 'i1', batch: 'A', qty: 8, remnantW: 65, remnantH: 45}]

    it('fits a 65x45 remnant', () => {
        expect(remnantFits(lots[0], 65, 45)).toBe(true)
        expect(remnantFits(lots[0], 70, 70)).toBe(false)
    })

    it('blocks a second write-off of the same job material', () => {
        const moves: StockMove[] = [{id: 'm1', itemId: 'i1', kind: 'writeoff', qty: 1, jobId: 'j1', at: '2026-12-13'}]
        expect(preventDoubleWriteoff(moves, 'i1', 'j1')).toBe(false)
        expect(available(lots, [], 'i1')).toBe(8)
    })

    it('own-account transfer is not revenue', () => {
        const before: LedgerLine[] = []
        const transfer: LedgerLine = {
            id: 't1', accountId: 'cash', amount: 1000, at: '2026-12-13', kind: 'transfer',
            counterpartyAccountId: 'card', label: 'перевод',
        }
        expect(periodRevenue(before)).toBe(0)
        expect(transferDoesNotChangeRevenue(before, transfer)).toBe(true)
    })

    it('filters catalog by query and low stock', () => {
        const item: StockItem = {
            id: 'i1',
            title: 'Алькантара чёрная',
            sku: 'ALC-BLK',
            kind: 'leather',
            color: 'чёрный',
            unit: 'м',
            buy: 100,
            sell: 0,
            minQty: 3,
            supplier: 'Юг-кожа',
        }
        expect(matchStockQuery(item, 'alc')).toBe(true)
        expect(matchStockQuery(item, 'керамика')).toBe(false)
        expect(isLowStock(item, 2)).toBe(true)
        expect(isLowStock(item, 4)).toBe(false)
    })
})
