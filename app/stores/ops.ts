import {STOCK_CATALOG} from '@/constants/stockCatalog'
import {createId, todayIso} from '@/utils/id'
import {sanitizeText} from '@/utils/sanitize'
import {
    available,
    preventDoubleWriteoff,
    remnantFits,
    type StockItem,
    type StockLot,
    type StockMove,
} from '@/utils/stock'
import {accountBalance, type LedgerAccount, type LedgerLine} from '@/utils/accounts'
import {atelierDefaults, type EstimateVariant} from '@/utils/estimateVariants'

export interface JobPhoto {
    id: string
    jobId: string
    zoneId?: string
    group: 'intake' | 'process' | 'result'
    public: boolean
    src: string
}

export interface InspectionMark {
    id: string
    jobId: string
    zoneId: string
    note: string
    work: string
}

export interface FollowUp {
    id: string
    clientId: string
    jobId?: string
    title: string
    due: string
    channel: 'none' | 'sms' | 'telegram'
    optedOut: boolean
    sent: boolean
}

export interface Lead {
    id: string
    name: string
    source: string
    status: 'new' | 'order' | 'lost'
    reason?: string
}

export interface ChatMessage {
    id: string
    jobId: string
    at: string
    from: 'shop' | 'client'
    text: string
}

export interface ExtraOffer {
    id: string
    jobId: string
    title: string
    price: number
    hours: number
    version: number
    status: 'pending' | 'accepted' | 'declined'
}

const STORAGE_KEY = 'nit-ops-v1'

interface OpsState {
    items: StockItem[]
    lots: StockLot[]
    moves: StockMove[]
    photos: JobPhoto[]
    marks: InspectionMark[]
    followups: FollowUp[]
    leads: Lead[]
    messages: ChatMessage[]
    extras: ExtraOffer[]
    accounts: LedgerAccount[]
    ledger: LedgerLine[]
    variants: EstimateVariant[]
    mailingPaused: boolean
}

function catalogItems(): StockItem[] {
    return STOCK_CATALOG.map((row, index) => ({
        ...row,
        id: `cat_${String(index + 1).padStart(3, '0')}`,
    }))
}

function mergeStock(savedItems: StockItem[] | undefined, savedLots: StockLot[] | undefined, savedMoves: StockMove[] | undefined) {
    const catalog = catalogItems()
    const bySku = new Map(catalog.map((item) => [item.sku.toLowerCase(), item]))
    const idMap = new Map<string, string>()
    const custom: StockItem[] = []

    for (const row of savedItems || []) {
        const key = (row.sku || '').toLowerCase()
        const hit = key ? bySku.get(key) : undefined
        if (hit) {
            idMap.set(row.id, hit.id)
            bySku.set(key, {
                ...hit,
                ...row,
                id: hit.id,
                title: row.title || hit.title,
                sku: hit.sku,
            })
        }
        else {
            custom.push(row)
            idMap.set(row.id, row.id)
        }
    }

    const items = [...bySku.values(), ...custom]
    const remap = (id: string) => idMap.get(id) || id
    const lots = (savedLots?.length ? savedLots : [
        {id: 'l1', itemId: 'cat_001', batch: 'A-12', qty: 8, remnantW: 65, remnantH: 45},
        {id: 'l2', itemId: 'cat_024', batch: 'C-3', qty: 400},
        {id: 'l3', itemId: 'cat_004', batch: 'N-7', qty: 3},
    ]).map((lot) => ({...lot, itemId: remap(lot.itemId)}))
    const moves = (savedMoves || []).map((move) => ({...move, itemId: remap(move.itemId)}))

    return {items, lots, moves}
}

function seed(): OpsState {
    const merged = mergeStock(undefined, undefined, undefined)
    return {
        items: merged.items,
        lots: merged.lots,
        moves: merged.moves,
        photos: [],
        marks: [],
        followups: [],
        leads: [],
        messages: [],
        extras: [],
        accounts: [
            {id: 'acc-cash', title: 'Наличные', kind: 'cash', opening: 30000},
            {id: 'acc-card', title: 'Карта', kind: 'card', opening: 0},
        ],
        ledger: [],
        variants: atelierDefaults(),
        mailingPaused: false,
    }
}

function load(): OpsState {
    const base = seed()
    if (!import.meta.client) return base
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return base
        const parsed = JSON.parse(raw) as Partial<OpsState>
        const stock = mergeStock(parsed.items, parsed.lots, parsed.moves)
        return {
            ...base,
            ...parsed,
            items: stock.items,
            lots: stock.lots,
            moves: stock.moves,
        }
    }
    catch {
        return base
    }
}

export const useOpsStore = defineStore('ops', () => {
    const state = ref<OpsState>(load())
    const persist = ref(false)

    function hydrate() {
        if (!import.meta.client) return
        state.value = load()
        persist.value = true
    }

    if (import.meta.client) {
        watch(state, () => {
            if (!persist.value) return
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.value))
        }, {deep: true})
    }

    function addItem(input: Omit<StockItem, 'id'>) {
        const row: StockItem = {...input, id: createId('i'), title: sanitizeText(input.title, 80)}
        state.value.items.unshift(row)
        return row
    }

    function addLot(input: Omit<StockLot, 'id'>) {
        const row = {...input, id: createId('lot')}
        state.value.lots.unshift(row)
        return row
    }

    function moveStock(input: Omit<StockMove, 'id' | 'at'> & {at?: string}) {
        if (input.kind === 'writeoff' && input.jobId && !preventDoubleWriteoff(state.value.moves, input.itemId, input.jobId)) {
            return {ok: false as const, error: 'already_written'}
        }
        if ((input.kind === 'issue' || input.kind === 'reserve') && available(state.value.lots, state.value.moves, input.itemId) < input.qty) {
            return {ok: false as const, error: 'not_enough'}
        }
        const row: StockMove = {
            ...input,
            id: createId('mv'),
            at: input.at || todayIso(),
        }
        if (input.kind === 'writeoff' || input.kind === 'issue') {
            const lot = state.value.lots.find(item => item.itemId === input.itemId)
            if (lot) lot.qty = Math.max(0, lot.qty - input.qty)
        }
        if (input.kind === 'in') {
            const lot = state.value.lots.find(item => item.itemId === input.itemId)
            if (lot) lot.qty += input.qty
        }
        if (input.kind === 'release' && input.jobId) {
            /* reservation freed, qty stays */
        }
        state.value.moves.unshift(row)
        return {ok: true as const, row}
    }

    function suggestRemnant(needW: number, needH: number) {
        return state.value.lots.filter(lot => remnantFits(lot, needW, needH))
    }

    function addPhoto(photo: Omit<JobPhoto, 'id'>) {
        if (state.value.photos.filter(item => item.jobId === photo.jobId).length >= 16) return null
        const row = {...photo, id: createId('ph')}
        state.value.photos.unshift(row)
        return row
    }

    function addMark(mark: Omit<InspectionMark, 'id'>) {
        const row = {...mark, id: createId('mk'), note: sanitizeText(mark.note, 200), work: sanitizeText(mark.work, 80)}
        state.value.marks.unshift(row)
        return row
    }

    function addFollowup(row: Omit<FollowUp, 'id' | 'sent'>) {
        const next = {...row, id: createId('fu'), sent: false, title: sanitizeText(row.title, 120)}
        state.value.followups.unshift(next)
        return next
    }

    function sendFollowups() {
        if (state.value.mailingPaused) return 0
        let n = 0
        for (const row of state.value.followups) {
            if (!row.sent && !row.optedOut && row.channel !== 'none') {
                row.sent = true
                n += 1
            }
        }
        return n
    }

    function offerExtra(jobId: string, title: string, price: number, hours: number) {
        const last = state.value.extras.find(item => item.jobId === jobId)
        const version = (last?.version || 0) + 1
        const row: ExtraOffer = {id: createId('x'), jobId, title, price, hours, version, status: 'pending'}
        state.value.extras.unshift(row)
        return row
    }

    function decideExtra(id: string, accept: boolean) {
        const row = state.value.extras.find(item => item.id === id)
        if (!row || row.status !== 'pending') return null
        row.status = accept ? 'accepted' : 'declined'
        return row
    }

    function addMessage(jobId: string, from: ChatMessage['from'], text: string) {
        const row: ChatMessage = {id: createId('msg'), jobId, from, at: new Date().toISOString(), text: sanitizeText(text, 400)}
        state.value.messages.unshift(row)
        return row
    }

    function addLedger(line: Omit<LedgerLine, 'id'>) {
        const row = {...line, id: createId('ld'), label: sanitizeText(line.label, 120)}
        state.value.ledger.unshift(row)
        return row
    }

    function balances() {
        return state.value.accounts.map(account => ({
            ...account,
            balance: accountBalance(account, state.value.ledger),
        }))
    }

    return {
        state,
        hydrate,
        addItem,
        addLot,
        moveStock,
        suggestRemnant,
        addPhoto,
        addMark,
        addFollowup,
        sendFollowups,
        offerExtra,
        decideExtra,
        addMessage,
        addLedger,
        balances,
        available: (itemId: string) => available(state.value.lots, state.value.moves, itemId),
    }
})
