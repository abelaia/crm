export type StockMoveKind = 'in' | 'reserve' | 'issue' | 'writeoff' | 'return' | 'adjust' | 'release'

export interface StockItem {
    id: string
    title: string
    sku: string
    kind: 'leather' | 'chemical' | 'part' | 'other'
    color: string
    unit: string
    buy: number
    sell: number
    minQty: number
    supplier: string
    widthMm?: number
}

export interface StockLot {
    id: string
    itemId: string
    batch: string
    qty: number
    remnantW?: number
    remnantH?: number
}

export interface StockMove {
    id: string
    itemId: string
    lotId?: string
    kind: StockMoveKind
    qty: number
    jobId?: string
    at: string
}

export function onHand(lots: StockLot[], itemId: string) {
    return lots.filter(lot => lot.itemId === itemId).reduce((sum, lot) => sum + lot.qty, 0)
}

export function reserved(moves: StockMove[], itemId: string, jobId?: string) {
    return moves.reduce((sum, move) => {
        if (move.itemId !== itemId) return sum
        if (jobId && move.jobId !== jobId) return sum
        if (move.kind === 'reserve') return sum + move.qty
        if (move.kind === 'release' || move.kind === 'issue' || move.kind === 'writeoff') return sum - move.qty
        return sum
    }, 0)
}

export function available(lots: StockLot[], moves: StockMove[], itemId: string) {
    return Math.max(0, onHand(lots, itemId) - Math.max(0, reserved(moves, itemId)))
}

export function remnantFits(lot: StockLot, needW: number, needH: number) {
    if (!lot.remnantW || !lot.remnantH) return lot.qty > 0
    return (lot.remnantW >= needW && lot.remnantH >= needH)
        || (lot.remnantW >= needH && lot.remnantH >= needW)
}

export function canWriteOff(moves: StockMove[], itemId: string, jobId: string, qty: number) {
    const reservedQty = reserved(moves, itemId, jobId)
    const alreadyOut = moves
        .filter(move => move.itemId === itemId && move.jobId === jobId && (move.kind === 'issue' || move.kind === 'writeoff'))
        .reduce((sum, move) => sum + move.qty, 0)
    return alreadyOut + qty <= Math.max(reservedQty + alreadyOut, qty) && alreadyOut + qty > alreadyOut
}

export function preventDoubleWriteoff(moves: StockMove[], itemId: string, jobId: string) {
    return !moves.some(move => move.itemId === itemId && move.jobId === jobId && (move.kind === 'issue' || move.kind === 'writeoff'))
}

export function matchStockQuery(item: StockItem, query: string) {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return [item.title, item.sku, item.color, item.supplier, item.kind]
        .join(' ')
        .toLowerCase()
        .includes(q)
}

export function isLowStock(item: StockItem, availableQty: number) {
    return availableQty <= item.minQty
}
