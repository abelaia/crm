import {cleanVisual} from './vehicleArt'
import {JOB_STATUSES} from '@/constants/jobs'
import type {JobStatus} from '@/constants/jobs'
import type {Client, Job, JobNote, MoneyRow} from '@/stores/workspace'
import type {EstimateSnapshot} from '@/utils/estimateMath'
import {ESTIMATE_SNAPSHOT_VERSION, lineSum} from '@/utils/estimateMath'
import {clampAmount, isSafeId, parseIsoDate, sanitizeText} from '@/utils/sanitize'
import {ESTIMATE_LINE_KINDS} from '@/constants/estimate'

export const BACKUP_MAX_BYTES = 2 * 1024 * 1024
export const BACKUP_MAX_CLIENTS = 5_000
export const BACKUP_MAX_JOBS = 20_000
export const BACKUP_MAX_MONEY = 50_000
export const BACKUP_MAX_NOTES = 50_000

const jobStatuses = new Set(JOB_STATUSES.map(item => item.value))

function parseClient(raw: unknown): Client | null {
    if (!raw || typeof raw !== 'object') return null
    const row = raw as Record<string, unknown>
    if (!isSafeId(row.id, 'c')) return null
    const name = sanitizeText(String(row.name ?? ''), 120)
    if (!name) return null
    return {
        id: row.id as string,
        name,
        phone: sanitizeText(String(row.phone ?? ''), 40),
        note: sanitizeText(String(row.note ?? ''), 500),
    }
}

function parseEstimateSnapshot(raw: unknown): EstimateSnapshot | null {
    if (!raw || typeof raw !== 'object') return null
    const row = raw as Record<string, unknown>
    if (!Array.isArray(row.lines)) return null
    const kinds = new Set(ESTIMATE_LINE_KINDS.map(item => item.value))
    const lines = row.lines.flatMap((item) => {
        if (!item || typeof item !== 'object') return []
        const line = item as Record<string, unknown>
        const kind = kinds.has(line.kind as never) ? line.kind as EstimateSnapshot['lines'][number]['kind'] : null
        const title = sanitizeText(String(line.title ?? ''), 120)
        if (!kind || !title) return []
        const qty = Number(line.qty) || 0
        const price = clampAmount(line.price)
        return [{
            id: typeof line.id === 'string' ? line.id.slice(0, 64) : 'e_legacy',
            kind,
            title,
            unit: sanitizeText(String(line.unit ?? 'шт'), 12) || 'шт',
            qty,
            price,
            sum: clampAmount(line.sum) || lineSum(qty, price),
        }]
    })
    const subtotal = clampAmount(row.subtotal) || lines.reduce((sum, line) => sum + line.sum, 0)
    const discountPercent = Math.min(100, Math.max(0, Number(row.discountPercent) || 0))
    const discountAmount = clampAmount(row.discountAmount)
    const total = clampAmount(row.total)
    return {
        version: Number(row.version) || ESTIMATE_SNAPSHOT_VERSION,
        title: sanitizeText(String(row.title ?? 'Смета'), 120) || 'Смета',
        discountPercent,
        subtotal,
        discountAmount,
        total,
        lines,
        createdAt: parseIsoDate(row.createdAt) || parseIsoDate(new Date().toISOString().slice(0, 10))!,
    }
}

function parseJob(raw: unknown, clients: Map<string, Client>): Job | null {
    if (!raw || typeof raw !== 'object') return null
    const row = raw as Record<string, unknown>
    if (!isSafeId(row.id, 'j')) return null
    if (!isSafeId(row.clientId, 'c')) return null
    const client = clients.get(row.clientId as string)
    if (!client) return null
    const status = row.status as JobStatus
    if (!jobStatuses.has(status)) return null
    const title = sanitizeText(String(row.title ?? ''), 160)
    if (!title) return null
    const due = parseIsoDate(row.due) || parseIsoDate(new Date().toISOString().slice(0, 10))!
    const createdAt = parseIsoDate(row.createdAt) || due
    return {
        id: row.id as string,
        title,
        clientId: client.id,
        clientName: client.name,
        status,
        amount: clampAmount(row.amount),
        due,
        materials: sanitizeText(String(row.materials ?? ''), 800),
        createdAt,
        vehicleId: isSafeId(row.vehicleId, 'v') ? row.vehicleId as string : undefined,
        visual: row.visual === null ? null : cleanVisual(row.visual),
        estimate: parseEstimateSnapshot(row.estimate),
    }
}

function parseMoney(raw: unknown, jobIds: Set<string>, clientIds: Set<string>): MoneyRow | null {
    if (!raw || typeof raw !== 'object') return null
    const row = raw as Record<string, unknown>
    if (!isSafeId(row.id, 'm')) return null
    const label = sanitizeText(String(row.label ?? ''), 160)
    if (!label) return null
    const kind = row.kind === 'out' ? 'out' : 'in'
    const amount = clampAmount(row.amount)
    if (!amount) return null
    const at = parseIsoDate(row.at) || parseIsoDate(new Date().toISOString().slice(0, 10))!
    let jobId: string | undefined
    if (row.jobId !== undefined && row.jobId !== null && row.jobId !== '') {
        if (!isSafeId(row.jobId, 'j') || !jobIds.has(row.jobId as string)) return null
        jobId = row.jobId as string
    }
    let clientId: string | undefined
    if (row.clientId !== undefined && row.clientId !== null && row.clientId !== '') {
        if (!isSafeId(row.clientId, 'c') || !clientIds.has(row.clientId as string)) return null
        clientId = row.clientId as string
    }
    return {id: row.id as string, label, kind, amount, at, jobId, clientId}
}

function parseNote(raw: unknown, jobIds: Set<string>): JobNote | null {
    if (!raw || typeof raw !== 'object') return null
    const row = raw as Record<string, unknown>
    if (!isSafeId(row.id, 'n')) return null
    if (!isSafeId(row.jobId, 'j') || !jobIds.has(row.jobId as string)) return null
    const text = sanitizeText(String(row.text ?? ''), 400)
    if (!text) return null
    const at = parseIsoDate(row.at) || parseIsoDate(new Date().toISOString().slice(0, 10))!
    return {id: row.id as string, jobId: row.jobId as string, text, at}
}

export function parseWorkspaceBackup(raw: string) {
    if (raw.length > BACKUP_MAX_BYTES) {
        throw new Error('too_large')
    }
    let parsed: unknown
    try {
        parsed = JSON.parse(raw)
    }
    catch {
        throw new Error('invalid_json')
    }
    if (!parsed || typeof parsed !== 'object') throw new Error('invalid_shape')
    const body = parsed as Record<string, unknown>
    if (!Array.isArray(body.clients) || !Array.isArray(body.jobs) || !Array.isArray(body.money)) {
        throw new Error('invalid_shape')
    }
    const notesRaw = Array.isArray(body.notes) ? body.notes : []
    if (
        body.clients.length > BACKUP_MAX_CLIENTS
        || body.jobs.length > BACKUP_MAX_JOBS
        || body.money.length > BACKUP_MAX_MONEY
        || notesRaw.length > BACKUP_MAX_NOTES
    ) {
        throw new Error('too_many_rows')
    }

    const clients: Client[] = []
    const clientMap = new Map<string, Client>()
    const seenClient = new Set<string>()
    for (const item of body.clients) {
        const client = parseClient(item)
        if (!client || seenClient.has(client.id)) continue
        seenClient.add(client.id)
        clients.push(client)
        clientMap.set(client.id, client)
    }

    const jobs: Job[] = []
    const jobIds = new Set<string>()
    const seenJob = new Set<string>()
    for (const item of body.jobs) {
        const job = parseJob(item, clientMap)
        if (!job || seenJob.has(job.id)) continue
        seenJob.add(job.id)
        jobs.push(job)
        jobIds.add(job.id)
    }

    const clientIds = new Set(clients.map(c => c.id))
    const money: MoneyRow[] = []
    const seenMoney = new Set<string>()
    for (const item of body.money) {
        const row = parseMoney(item, jobIds, clientIds)
        if (!row || seenMoney.has(row.id)) continue
        seenMoney.add(row.id)
        money.push(row)
    }

    const notes: JobNote[] = []
    const seenNote = new Set<string>()
    for (const item of notesRaw) {
        const note = parseNote(item, jobIds)
        if (!note || seenNote.has(note.id)) continue
        seenNote.add(note.id)
        notes.push(note)
    }

    return {clients, jobs, money, notes}
}

export function parseStoredWorkspace(raw: string) {
    return parseWorkspaceBackup(raw)
}