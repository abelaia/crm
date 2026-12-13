import type {EstimateLineKind} from '@/constants/estimate'

export interface EstimateLineInput {
    id: string
    kind: EstimateLineKind
    title: string
    qty: number
    price: number
    unit?: string
}

export interface EstimateSnapshot {
    version: number
    title: string
    discountPercent: number
    subtotal: number
    discountAmount: number
    total: number
    lines: {
        id: string
        kind: EstimateLineKind
        title: string
        unit: string
        qty: number
        price: number
        sum: number
    }[]
    createdAt: string
}

export const ESTIMATE_SNAPSHOT_VERSION = 1

export function lineSum(qty: number, price: number) {
    const q = Number(qty)
    const p = Number(price)
    if (!Number.isFinite(q) || !Number.isFinite(p)) return 0
    return Math.max(0, Math.round(q * p))
}

export function clampDiscount(value: number) {
    const n = Number(value)
    if (!Number.isFinite(n)) return 0
    return Math.min(100, Math.max(0, n))
}

export function estimateTotals(lines: {qty: number; price: number}[], discountPercent: number) {
    const subtotal = lines.reduce((sum, line) => sum + lineSum(line.qty, line.price), 0)
    const discount = clampDiscount(discountPercent)
    const discountAmount = Math.round(subtotal * (discount / 100))
    const total = Math.max(0, subtotal - discountAmount)
    return {subtotal, discountPercent: discount, discountAmount, total}
}

export function snapshotEstimate(input: {
    title: string
    discountPercent: number
    lines: EstimateLineInput[]
    createdAt: string
}): EstimateSnapshot {
    const lines = input.lines
        .filter(line => line.title.trim())
        .map(line => ({
            id: line.id,
            kind: line.kind,
            title: line.title.trim(),
            unit: (line.unit || 'шт').trim() || 'шт',
            qty: Number(line.qty) || 0,
            price: Math.max(0, Math.round(Number(line.price) || 0)),
            sum: lineSum(line.qty, line.price),
        }))
    const totals = estimateTotals(lines, input.discountPercent)
    return {
        version: ESTIMATE_SNAPSHOT_VERSION,
        title: input.title.trim() || 'Смета',
        ...totals,
        lines,
        createdAt: input.createdAt,
    }
}