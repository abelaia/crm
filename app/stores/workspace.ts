import type {VehicleVisual} from '@/utils/vehicleArt'
import type {JobStatus} from '@/constants/jobs'
import {parseStoredWorkspace, parseWorkspaceBackup} from '@/utils/backup'
import {compareIso, inMoneyPeriod, isOverdue} from '@/utils/dates'
import {createId, shiftIso, todayIso} from '@/utils/id'
import type {ProcessKind} from '@/constants/process'
import {statusFromStage} from '@/constants/process'
import type {EstimateSnapshot} from '@/utils/estimateMath'
import type {JobCosts} from '@/utils/profit'
import {emptyCosts} from '@/utils/profit'
import {jobDebt as calcDebt, jobOverpay as calcOverpay, paidTowardJob, paymentFitsJob} from '@/utils/settlement'
import {clampAmount, isSafeId, parseIsoDate, sanitizePhone, sanitizeText} from '@/utils/sanitize'
import {JOB_STATUSES} from '@/constants/jobs'

export type {JobStatus}

export interface Client {
    id: string
    name: string
    phone: string
    note: string
}

export interface Job {
    id: string
    title: string
    clientId: string
    clientName: string
    status: JobStatus
    amount: number
    due: string
    materials: string
    createdAt: string
    estimate?: EstimateSnapshot | null
    visual?: VehicleVisual | null
    vehicleId?: string | null
    processKind?: ProcessKind
    stage?: string
    version?: number
    costs?: JobCosts
}

export interface MoneyRow {
    id: string
    label: string
    kind: 'in' | 'out'
    amount: number
    at: string
    jobId?: string
    clientId?: string
}

export interface JobNote {
    id: string
    jobId: string
    text: string
    at: string
}

export type ClientInput = Omit<Client, 'id'> & {id?: string}
export type JobInput = Omit<Job, 'id' | 'clientName' | 'createdAt'> & {
    id?: string
    createdAt?: string
    estimate?: EstimateSnapshot | null
}
export type MoneyInput = Omit<MoneyRow, 'id'> & {id?: string}

const STORAGE_KEY = 'nit-workspace-v1'
export const WORKSPACE_FORMAT = 2

function buildSeed() {
    const clients: Client[] = [
        {id: 'c1', name: 'Андрей Соколов', phone: '+7 903 441-28-17', note: 'Постоянный, любит чёрную экокожу'},
        {id: 'c2', name: 'Марина Лебедева', phone: '+7 918 220-09-44', note: 'Ждёт расчёт по рулю'},
        {id: 'c3', name: 'ИП «Юг Авто»', phone: '+7 863 301-55-02', note: 'Партия сидений, предоплата 50%'},
        {id: 'c4', name: 'Олег Петров', phone: '+7 928 115-73-90', note: ''},
    ]

    const jobs: Job[] = [
        {
            id: 'j1',
            title: 'Перетяжка передних сидений',
            clientId: 'c1',
            clientName: 'Андрей Соколов',
            status: 'in_progress',
            amount: 48000,
            due: shiftIso(5),
            materials: 'Экокожа Nero, нить 40',
            createdAt: shiftIso(-4),
        },
        {
            id: 'j2',
            title: 'Руль + подлокотник',
            clientId: 'c2',
            clientName: 'Марина Лебедева',
            status: 'new',
            amount: 12500,
            due: shiftIso(8),
            materials: '',
            createdAt: shiftIso(-2),
        },
        {
            id: 'j3',
            title: 'Салон целиком, Vito',
            clientId: 'c3',
            clientName: 'ИП «Юг Авто»',
            status: 'waiting',
            amount: 186000,
            due: shiftIso(14),
            materials: 'Ждёт поставку кожи',
            createdAt: shiftIso(-6),
        },
        {
            id: 'j4',
            title: 'Ремонт шва на диване',
            clientId: 'c4',
            clientName: 'Олег Петров',
            status: 'done',
            amount: 4500,
            due: shiftIso(-7),
            materials: '',
            createdAt: shiftIso(-12),
        },
        {
            id: 'j5',
            title: 'Потолок + стойки',
            clientId: 'c1',
            clientName: 'Андрей Соколов',
            status: 'new',
            amount: 32000,
            due: shiftIso(-1),
            materials: '',
            createdAt: shiftIso(-1),
        },
        {
            id: 'j6',
            title: 'Задние сиденья, алькантара',
            clientId: 'c3',
            clientName: 'ИП «Юг Авто»',
            status: 'in_progress',
            amount: 74000,
            due: shiftIso(3),
            materials: '',
            createdAt: shiftIso(-5),
        },
    ]

    const money: MoneyRow[] = [
        {id: 'm1', label: 'Предоплата — Соколов', kind: 'in', amount: 20000, at: shiftIso(-3), jobId: 'j1', clientId: 'c1'},
        {id: 'm2', label: 'Кожа Nero, 12 м', kind: 'out', amount: 16800, at: shiftIso(-2)},
        {id: 'm3', label: 'Оплата — Петров', kind: 'in', amount: 4500, at: shiftIso(-8), jobId: 'j4', clientId: 'c4'},
        {id: 'm4', label: 'Нитки и клей', kind: 'out', amount: 2100, at: shiftIso(-1)},
        {id: 'm5', label: 'Предоплата — Юг Авто', kind: 'in', amount: 90000, at: shiftIso(-5), jobId: 'j3', clientId: 'c3'},
        {id: 'm6', label: 'Остаток — Соколов', kind: 'in', amount: 12000, at: shiftIso(-1), jobId: 'j1', clientId: 'c1'},
    ]

    return {clients, jobs, money}
}

function emptyState() {
    return {clients: [] as Client[], jobs: [] as Job[], money: [] as MoneyRow[]}
}

function loadState() {
    if (!import.meta.client) return {data: emptyState(), persist: false, error: ''}

    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return {data: emptyState(), persist: true, error: ''}
        return {data: parseStoredWorkspace(raw), persist: true, error: ''}
    }
    catch {
        return {
            data: emptyState(),
            persist: false,
            error: 'Не удалось прочитать сохранённую базу. Файл в браузере не перезаписан — скачайте копию или исправьте JSON.',
        }
    }
}

export const useWorkspaceStore = defineStore('workspace', () => {
    const initial = loadState()
    const clients = ref<Client[]>(initial.data.clients)
    const jobs = ref<Job[]>(initial.data.jobs)
    const money = ref<MoneyRow[]>(initial.data.money)
    const persistEnabled = ref(initial.persist)
    const loadError = ref(initial.error)
    const lastMoneyError = ref('')
    const globalQuery = ref('')

    function hydrateFromStorage() {
        if (!import.meta.client) return
        const loaded = loadState()
        clients.value = loaded.data.clients
        jobs.value = loaded.data.jobs
        money.value = loaded.data.money
        persistEnabled.value = loaded.persist
        loadError.value = loaded.error
    }

    if (import.meta.client) {
        watch(
            [clients, jobs, money],
            () => {
                if (!persistEnabled.value) return
                localStorage.setItem(STORAGE_KEY, JSON.stringify({
                    version: WORKSPACE_FORMAT,
                    clients: clients.value,
                    jobs: jobs.value,
                    money: money.value,
                }))
            },
            {deep: true},
        )
    }

    const settings = computed(() => useSettingsStore())

    const moneyInPeriod = computed(() =>
        money.value.filter(row => inMoneyPeriod(row.at, settings.value.moneyPeriod)),
    )

    const periodIncome = computed(() =>
        moneyInPeriod.value.filter(m => m.kind === 'in').reduce((s, m) => s + m.amount, 0),
    )

    const periodExpense = computed(() =>
        moneyInPeriod.value.filter(m => m.kind === 'out').reduce((s, m) => s + m.amount, 0),
    )

    const periodBalance = computed(() => periodIncome.value - periodExpense.value)

    const jobsByStatus = computed(() => {
        const map: Record<JobStatus, Job[]> = {
            new: [],
            in_progress: [],
            waiting: [],
            done: [],
        }
        for (const job of jobs.value) {
            map[job.status].push(job)
        }
        for (const status of Object.keys(map) as JobStatus[]) {
            map[status].sort((a, b) => compareIso(a.due, b.due))
        }
        return map
    })

    const openJobs = computed(() =>
        jobs.value.filter(j => j.status !== 'done'),
    )

    const openJobsCount = computed(() => openJobs.value.length)

    const moneyByJob = computed(() => {
        const map = new Map<string, number>()
        for (const job of jobs.value) {
            map.set(job.id, paidTowardJob(money.value, job.id))
        }
        return map
    })

    const overdueJobs = computed(() =>
        openJobs.value
            .filter(job => isOverdue(job.due))
            .sort((a, b) => compareIso(a.due, b.due)),
    )

    const priorityJobs = computed(() =>
        [...openJobs.value].sort((a, b) => {
            const aOver = isOverdue(a.due) ? 0 : 1
            const bOver = isOverdue(b.due) ? 0 : 1
            if (aOver !== bOver) return aOver - bOver
            return compareIso(a.due, b.due)
        }),
    )

    const totalReceivable = computed(() =>
        jobs.value.reduce((sum, job) => sum + jobDebt(job.id), 0),
    )

    function getClient(id: string) {
        return clients.value.find(c => c.id === id)
    }

    function getJob(id: string) {
        return jobs.value.find(j => j.id === id)
    }

    function jobsForClient(clientId: string) {
        return jobs.value
            .filter(j => j.clientId === clientId)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    }

    function moneyForClient(clientId: string) {
        return money.value.filter(m =>
            m.clientId === clientId
            || jobs.value.some(j => j.id === m.jobId && j.clientId === clientId),
        )
    }

    function moneyForJob(jobId: string) {
        return money.value.filter(m => m.jobId === jobId)
    }

    function paidForJob(jobId: string) {
        return moneyByJob.value.get(jobId) || 0
    }

    function jobDebt(jobId: string) {
        const job = getJob(jobId)
        if (!job) return 0
        return calcDebt(job.amount, paidForJob(jobId))
    }

    function jobOverpay(jobId: string) {
        const job = getJob(jobId)
        if (!job) return 0
        return calcOverpay(job.amount, paidForJob(jobId))
    }

    function clientStats(clientId: string) {
        const list = jobsForClient(clientId)
        const last = list[0]
        const paidIn = moneyForClient(clientId)
            .filter(row => row.kind === 'in')
            .reduce((sum, row) => sum + row.amount, 0)
        return {
            jobsCount: list.length,
            openCount: list.filter(j => j.status !== 'done').length,
            lastAt: last?.createdAt || '',
            paidIn,
        }
    }

    function searchAll(query: string) {
        const q = sanitizeText(query, 120).toLowerCase()
        if (!q) {
            return {clients: [] as Client[], jobs: [] as Job[]}
        }
        return {
            clients: clients.value.filter(c =>
                c.name.toLowerCase().includes(q)
                || c.phone.includes(q)
                || c.note.toLowerCase().includes(q),
            ).slice(0, 8),
            jobs: jobs.value.filter(j =>
                j.title.toLowerCase().includes(q)
                || j.clientName.toLowerCase().includes(q)
                || j.materials.toLowerCase().includes(q),
            ).slice(0, 8),
        }
    }

    function saveClient(input: ClientInput) {
        const name = sanitizeText(input.name, 120)
        if (!name) return null
        const phone = sanitizeText(input.phone, 40)
        const note = sanitizeText(input.note, 500)

        if (input.id) {
            if (!isSafeId(input.id, 'c')) return null
            const client = clients.value.find(c => c.id === input.id)
            if (!client) return null
            client.name = name
            client.phone = phone
            client.note = note
            for (const job of jobs.value) {
                if (job.clientId === client.id) job.clientName = client.name
            }
            return client
        }

        const client: Client = {
            id: createId('c'),
            name,
            phone,
            note,
        }
        clients.value.unshift(client)
        return client
    }

    function removeClient(id: string) {
        const hasJobs = jobs.value.some(j => j.clientId === id)
        if (hasJobs) return false
        clients.value = clients.value.filter(c => c.id !== id)
        return true
    }

    function saveJob(input: JobInput) {
        const client = getClient(input.clientId)
        const title = sanitizeText(input.title, 160)
        if (!client || !title) return null
        const statusOk = JOB_STATUSES.some(item => item.value === input.status)
        const status = statusOk ? input.status : 'new'
        const due = parseIsoDate(input.due) || todayIso()
        const materials = sanitizeText(input.materials || '', 800)
        const amount = clampAmount(input.amount)

        if (input.id) {
            if (!isSafeId(input.id, 'j')) return null
            const job = jobs.value.find(j => j.id === input.id)
            if (!job) return null
            job.title = title
            job.clientId = client.id
            job.clientName = client.name
            job.status = status
            job.amount = amount
            job.due = due
            job.materials = materials
            if (input.estimate !== undefined) job.estimate = input.estimate
            if (input.visual !== undefined) job.visual = input.visual
            if (input.vehicleId !== undefined) job.vehicleId = input.vehicleId
            if (input.processKind) job.processKind = input.processKind
            if (input.stage) {
                job.stage = input.stage
                job.status = statusFromStage(input.stage)
            }
            job.version = (job.version || 1) + 1
            if (input.costs) job.costs = input.costs
            return job
        }

        const job: Job = {
            id: createId('j'),
            title,
            clientId: client.id,
            clientName: client.name,
            status,
            amount,
            due,
            materials,
            createdAt: parseIsoDate(input.createdAt) || todayIso(),
            estimate: input.estimate ?? null,
            visual: input.visual,
            vehicleId: input.vehicleId ?? null,
            processKind: input.processKind || 'universal',
            stage: input.stage || 'Заявка',
            version: 1,
            costs: input.costs || emptyCosts(),
        }
        jobs.value.unshift(job)
        return job
    }

    function moveJob(id: string, status: JobStatus) {
        const job = jobs.value.find(j => j.id === id)
        if (job) job.status = status
    }

    function removeJob(id: string) {
        jobs.value = jobs.value.filter(j => j.id !== id)
        money.value = money.value.map(row => (
            row.jobId === id ? {...row, jobId: undefined} : row
        ))
    }

    function saveMoney(input: MoneyInput) {
        lastMoneyError.value = ''
        const label = sanitizeText(input.label, 160)
        const amount = clampAmount(input.amount)
        if (!label || !amount) {
            lastMoneyError.value = 'Укажите название и сумму'
            return null
        }
        const kind = input.kind === 'out' ? 'out' : 'in'
        const at = parseIsoDate(input.at) || todayIso()

        let jobId = input.jobId && isSafeId(input.jobId, 'j') ? input.jobId : undefined
        if (jobId && !getJob(jobId)) jobId = undefined

        let clientId = input.clientId && isSafeId(input.clientId, 'c') ? input.clientId : undefined
        if (!clientId && jobId) clientId = getJob(jobId)?.clientId
        if (clientId && !getClient(clientId)) clientId = undefined

        if (kind === 'in' && jobId) {
            const job = getJob(jobId)
            const already = paidTowardJob(money.value, jobId, input.id)
            if (job && !paymentFitsJob(job.amount, already, amount)) {
                lastMoneyError.value = 'Нельзя внести больше, чем осталось получить по заказу'
                return null
            }
        }

        if (input.id) {
            if (!isSafeId(input.id, 'm')) return null
            const row = money.value.find(m => m.id === input.id)
            if (!row) return null
            row.label = label
            row.kind = kind
            row.amount = amount
            row.at = at
            row.jobId = jobId
            row.clientId = clientId
            return row
        }

        const row: MoneyRow = {
            id: createId('m'),
            label,
            kind,
            amount,
            at,
            jobId,
            clientId,
        }
        money.value.unshift(row)
        return row
    }

    function removeMoney(id: string) {
        money.value = money.value.filter(m => m.id !== id)
    }

    function correctMoney(id: string) {
        const row = money.value.find(item => item.id === id)
        if (!row) return null
        return saveMoney({
            label: `Корректировка: ${row.label}`,
            kind: row.kind === 'in' ? 'out' : 'in',
            amount: row.amount,
            at: todayIso(),
            jobId: row.jobId,
            clientId: row.clientId,
        })
    }

    const isEmpty = computed(() =>
        !clients.value.length && !jobs.value.length && !money.value.length,
    )

    function resetDemo() {
        persistEnabled.value = true
        loadError.value = ''
        const seed = buildSeed()
        clients.value = structuredClone(seed.clients)
        jobs.value = structuredClone(seed.jobs)
        money.value = structuredClone(seed.money)
        const settingsStore = useSettingsStore()
        settingsStore.setWorkspaceMode('demo')
        if (!settingsStore.shopName || settingsStore.shopName === 'Мастерская') {
            settingsStore.setShopName('Ателье (пример)')
        }
    }

    function startLive(shop?: string) {
        persistEnabled.value = true
        loadError.value = ''
        clients.value = []
        jobs.value = []
        money.value = []
        const settingsStore = useSettingsStore()
        settingsStore.setWorkspaceMode('live')
        settingsStore.showGuide()
        if (shop?.trim()) settingsStore.setShopName(shop)
    }

    function exportBackup() {
        return JSON.stringify({
            version: WORKSPACE_FORMAT,
            exportedAt: new Date().toISOString(),
            clients: clients.value,
            jobs: jobs.value,
            money: money.value,
        }, null, 2)
    }

    function importBackup(raw: string) {
        const parsed = parseWorkspaceBackup(raw)
        persistEnabled.value = true
        loadError.value = ''
        clients.value = parsed.clients
        jobs.value = parsed.jobs
        money.value = parsed.money
        useSettingsStore().setWorkspaceMode('live')
    }

    return {
        clients,
        jobs,
        money,
        globalQuery,
        jobsByStatus,
        openJobs,
        openJobsCount,
        moneyInPeriod,
        periodIncome,
        periodExpense,
        periodBalance,
        overdueJobs,
        priorityJobs,
        totalReceivable,
        getClient,
        getJob,
        jobsForClient,
        moneyForClient,
        moneyForJob,
        paidForJob,
        jobDebt,
        jobOverpay,
        persistEnabled,
        loadError,
        lastMoneyError,
        hydrateFromStorage,
        clientStats,
        searchAll,
        saveClient,
        removeClient,
        saveJob,
        moveJob,
        removeJob,
        saveMoney,
        removeMoney,
        correctMoney,
        isEmpty,
        resetDemo,
        startLive,
        exportBackup,
        importBackup,
        // legacy aliases
        monthIncome: periodIncome,
        monthExpense: periodExpense,
        monthBalance: periodBalance,
    }
})