import {ESTIMATE_LINE_KINDS, type EstimateLineKind} from '@/constants/estimate'
import {createId} from '@/utils/id'

export interface EstimateLine {
    id: string
    kind: EstimateLineKind
    title: string
    qty: number
    price: number
}

const STORAGE_KEY = 'nit-estimate-draft-v1'

function defaultLines(): EstimateLine[] {
    return [
        {id: createId('e'), kind: 'work', title: 'Работа мастера', qty: 1, price: 15000},
        {id: createId('e'), kind: 'material', title: 'Материал', qty: 1, price: 8000},
    ]
}

function loadDraft() {
    if (!import.meta.client) {
        return {title: 'Смета работ', discount: 0, lines: defaultLines()}
    }
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return {title: 'Смета работ', discount: 0, lines: defaultLines()}
        const parsed = JSON.parse(raw) as {
            title?: string
            discount?: number
            lines?: EstimateLine[]
        }
        const kinds = new Set(ESTIMATE_LINE_KINDS.map(item => item.value))
        const lines = (parsed.lines || []).filter(line =>
            line && kinds.has(line.kind) && typeof line.title === 'string',
        ).slice(0, 80).map(line => ({
            id: line.id || createId('e'),
            kind: line.kind,
            title: line.title.slice(0, 120),
            qty: Number(line.qty) || 0,
            price: Number(line.price) || 0,
        }))
        return {
            title: String(parsed.title || 'Смета работ').slice(0, 120),
            discount: Math.min(100, Math.max(0, Number(parsed.discount) || 0)),
            lines: lines.length ? lines : defaultLines(),
        }
    }
    catch {
        return {title: 'Смета работ', discount: 0, lines: defaultLines()}
    }
}

export function useEstimateDraft() {
    const draft = ref(loadDraft())

    if (import.meta.client) {
        watch(draft, (value) => {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
        }, {deep: true})
    }

    return draft
}