import type {JobStatus} from '@/constants/jobs'
import {createId, todayIso} from '@/utils/id'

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

export type ClientInput = Omit<Client, 'id'> & {id?: string}
export type JobInput = Omit<Job, 'id' | 'clientName' | 'createdAt'> & {
    id?: string
    createdAt?: string
}
export type MoneyInput = Omit<MoneyRow, 'id'> & {id?: string}

const STORAGE_KEY = 'nit-workspace-v1'

const seedClients: Client[] = [
    {id: 'c1', name: 'Андрей Соколов', phone: '+7 903 441-28-17', note: 'Постоянный, любит чёрную экокожу'},
    {id: 'c2', name: 'Марина Лебедева', phone: '+7 918 220-09-44', note: 'Ждёт расчёт по рулю'},
    {id: 'c3', name: 'ИП «Юг Авто»', phone: '+7 863 301-55-02', note: 'Партия сидений, предоплата 50%'},
    {id: 'c4', name: 'Олег Петров', phone: '+7 928 115-73-90', note: ''},
]

const seedJobs: Job[] = [
    {
        id: 'j1',
        title: 'Перетяжка передних сидений',
        clientId: 'c1',
        clientName: 'Андрей Соколов',
        status: 'in_progress',
        amount: 48000,
        due: '2026-03-18',
        materials: 'Экокожа Nero, нить 40',
        createdAt: '2026-03-10',
    },
    {
        id: 'j2',
        title: 'Руль + подлокотник',
        clientId: 'c2',
        clientName: 'Марина Лебедева',
        status: 'new',
        amount: 12500,
        due: '2026-03-20',
        materials: '',
        createdAt: '2026-03-12',
    },
    {
        id: 'j3',
        title: 'Салон целиком, Vito',
        clientId: 'c3',
        clientName: 'ИП «Юг Авто»',
        status: 'waiting',
        amount: 186000,
        due: '2026-03-28',
        materials: 'Ждёт поставку кожи',
        createdAt: '2026-03-08',
    },
    {
        id: 'j4',
        title: 'Ремонт шва на диване',
        clientId: 'c4',
        clientName: 'Олег Петров',
        status: 'done',
        amount: 4500,
        due: '2026-03-05',
        materials: '',
        createdAt: '2026-03-01',
    },
    {
        id: 'j5',
        title: 'Потолок + стойки',
        clientId: 'c1',
        clientName: 'Андрей Соколов',
        status: 'new',
        amount: 32000,
        due: '2026-03-25',
        materials: '',
        createdAt: '2026-03-12',
    },
    {
        id: 'j6',
        title: 'Задние сиденья, алькантара',
        clientId: 'c3',
        clientName: 'ИП «Юг Авто»',
        status: 'in_progress',
        amount: 74000,
        due: '2026-03-22',
        materials: '',
        createdAt: '2026-03-09',
    },
]

const seedMoney: MoneyRow[] = [
    {id: 'm1', label: 'Предоплата — Соколов', kind: 'in', amount: 20000, at: '2026-03-11', jobId: 'j1', clientId: 'c1'},
    {id: 'm2', label: 'Кожа Nero, 12 м', kind: 'out', amount: 16800, at: '2026-03-11'},
    {id: 'm3', label: 'Оплата — Петров', kind: 'in', amount: 4500, at: '2026-03-05', jobId: 'j4', clientId: 'c4'},
    {id: 'm4', label: 'Нитки и клей', kind: 'out', amount: 2100, at: '2026-03-09'},
    {id: 'm5', label: 'Предоплата — Юг Авто', kind: 'in', amount: 90000, at: '2026-03-08', jobId: 'j3', clientId: 'c3'},
]

function loadState() {
    if (!import.meta.client) {
        return {
            clients: structuredClone(seedClients),
            jobs: structuredClone(seedJobs),
            money: structuredClone(seedMoney),
        }
    }

    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) {
            return {
                clients: structuredClone(seedClients),
                jobs: structuredClone(seedJobs),
                money: structuredClone(seedMoney),
            }
        }
        const parsed = JSON.parse(raw) as {
            clients?: Client[]
            jobs?: Job[]
            money?: MoneyRow[]
        }
        return {
            clients: parsed.clients?.length ? parsed.clients : structuredClone(seedClients),
            jobs: (parsed.jobs || []).map(job => ({
                materials: '',
                createdAt: todayIso(),
                ...job,
            })),
            money: parsed.money?.length ? parsed.money : structuredClone(seedMoney),
        }
    }
    catch {
        return {
            clients: structuredClone(seedClients),
            jobs: structuredClone(seedJobs),
            money: structuredClone(seedMoney),
        }
    }
}

export const useWorkspaceStore = defineStore('workspace', () => {
    const initial = loadState()
    const clients = ref<Client[]>(initial.clients)
    const jobs = ref<Job[]>(initial.jobs)
    const money = ref<MoneyRow[]>(initial.money)
    const globalQuery = ref('')

    if (import.meta.client) {
        watch(
            [clients, jobs, money],
            () => {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({
                    clients: clients.value,
                    jobs: jobs.value,
                    money: money.value,
                }))
            },
            {deep: true},
        )
    }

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
        return map
    })

    const openJobsCount = computed(() =>
        jobs.value.filter(j => j.status !== 'done').length,
    )

    const monthIncome = computed(() =>
        money.value.filter(m => m.kind === 'in').reduce((s, m) => s + m.amount, 0),
    )

    const monthExpense = computed(() =>
        money.value.filter(m => m.kind === 'out').reduce((s, m) => s + m.amount, 0),
    )

    const monthBalance = computed(() => monthIncome.value - monthExpense.value)

    const moneyByJob = computed(() => {
        const map = new Map<string, number>()
        for (const row of money.value) {
            if (!row.jobId || row.kind !== 'in') continue
            map.set(row.jobId, (map.get(row.jobId) || 0) + row.amount)
        }
        return map
    })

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
        return money.value.filter(m => m.clientId === clientId || jobs.value.some(j => j.id === m.jobId && j.clientId === clientId))
    }

    function moneyForJob(jobId: string) {
        return money.value.filter(m => m.jobId === jobId)
    }

    function paidForJob(jobId: string) {
        return moneyByJob.value.get(jobId) || 0
    }

    function clientStats(clientId: string) {
        const list = jobsForClient(clientId)
        const last = list[0]
        return {
            jobsCount: list.length,
            openCount: list.filter(j => j.status !== 'done').length,
            lastAt: last?.createdAt || '',
        }
    }

    function searchAll(query: string) {
        const q = query.trim().toLowerCase()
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
        const name = input.name.trim()
        if (!name) return null

        if (input.id) {
            const client = clients.value.find(c => c.id === input.id)
            if (!client) return null
            client.name = name
            client.phone = input.phone.trim()
            client.note = input.note.trim()
            for (const job of jobs.value) {
                if (job.clientId === client.id) job.clientName = client.name
            }
            return client
        }

        const client: Client = {
            id: createId('c'),
            name,
            phone: input.phone.trim(),
            note: input.note.trim(),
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
        if (!client || !input.title.trim()) return null

        if (input.id) {
            const job = jobs.value.find(j => j.id === input.id)
            if (!job) return null
            job.title = input.title.trim()
            job.clientId = client.id
            job.clientName = client.name
            job.status = input.status
            job.amount = Math.max(0, Number(input.amount) || 0)
            job.due = input.due || todayIso()
            job.materials = (input.materials || '').trim()
            return job
        }

        const job: Job = {
            id: createId('j'),
            title: input.title.trim(),
            clientId: client.id,
            clientName: client.name,
            status: input.status || 'new',
            amount: Math.max(0, Number(input.amount) || 0),
            due: input.due || todayIso(),
            materials: (input.materials || '').trim(),
            createdAt: input.createdAt || todayIso(),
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
        const label = input.label.trim()
        const amount = Math.max(0, Number(input.amount) || 0)
        if (!label || !amount) return null

        if (input.id) {
            const row = money.value.find(m => m.id === input.id)
            if (!row) return null
            row.label = label
            row.kind = input.kind
            row.amount = amount
            row.at = input.at || todayIso()
            row.jobId = input.jobId
            row.clientId = input.clientId
            return row
        }

        const row: MoneyRow = {
            id: createId('m'),
            label,
            kind: input.kind,
            amount,
            at: input.at || todayIso(),
            jobId: input.jobId,
            clientId: input.clientId,
        }
        money.value.unshift(row)
        return row
    }

    function removeMoney(id: string) {
        money.value = money.value.filter(m => m.id !== id)
    }

    function resetDemo() {
        clients.value = structuredClone(seedClients)
        jobs.value = structuredClone(seedJobs)
        money.value = structuredClone(seedMoney)
    }

    return {
        clients,
        jobs,
        money,
        globalQuery,
        jobsByStatus,
        openJobsCount,
        monthIncome,
        monthExpense,
        monthBalance,
        getClient,
        getJob,
        jobsForClient,
        moneyForClient,
        moneyForJob,
        paidForJob,
        clientStats,
        searchAll,
        saveClient,
        removeClient,
        saveJob,
        moveJob,
        removeJob,
        saveMoney,
        removeMoney,
        resetDemo,
    }
})
