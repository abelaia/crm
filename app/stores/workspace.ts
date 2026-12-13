import type {JobStatus} from '@/constants/jobs'

export type {JobStatus}

export interface Client {
    id: string
    name: string
    phone: string
    note: string
    jobsCount: number
    lastAt: string
}

export interface Job {
    id: string
    title: string
    clientId: string
    clientName: string
    status: JobStatus
    amount: number
    due: string
    materials?: string
}

export interface MoneyRow {
    id: string
    label: string
    kind: 'in' | 'out'
    amount: number
    at: string
    jobId?: string
}

export const useWorkspaceStore = defineStore('workspace', () => {
    const clients = ref<Client[]>([
        {
            id: 'c1',
            name: 'Андрей Соколов',
            phone: '+7 903 441-28-17',
            note: 'Постоянный, любит чёрную экокожу',
            jobsCount: 4,
            lastAt: '2026-03-10',
        },
        {
            id: 'c2',
            name: 'Марина Лебедева',
            phone: '+7 918 220-09-44',
            note: 'Ждёт расчёт по рулю',
            jobsCount: 1,
            lastAt: '2026-03-12',
        },
        {
            id: 'c3',
            name: 'ИП «Юг Авто»',
            phone: '+7 863 301-55-02',
            note: 'Партия сидений, предоплата 50%',
            jobsCount: 2,
            lastAt: '2026-03-08',
        },
        {
            id: 'c4',
            name: 'Олег Петров',
            phone: '+7 928 115-73-90',
            note: '',
            jobsCount: 1,
            lastAt: '2026-02-28',
        },
    ])

    const jobs = ref<Job[]>([
        {
            id: 'j1',
            title: 'Перетяжка передних сидений',
            clientId: 'c1',
            clientName: 'Андрей Соколов',
            status: 'in_progress',
            amount: 48000,
            due: '2026-03-18',
            materials: 'Экокожа Nero, нить 40',
        },
        {
            id: 'j2',
            title: 'Руль + подлокотник',
            clientId: 'c2',
            clientName: 'Марина Лебедева',
            status: 'new',
            amount: 12500,
            due: '2026-03-20',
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
        },
        {
            id: 'j4',
            title: 'Ремонт шва на диване',
            clientId: 'c4',
            clientName: 'Олег Петров',
            status: 'done',
            amount: 4500,
            due: '2026-03-05',
        },
        {
            id: 'j5',
            title: 'Потолок + стойки',
            clientId: 'c1',
            clientName: 'Андрей Соколов',
            status: 'new',
            amount: 32000,
            due: '2026-03-25',
        },
        {
            id: 'j6',
            title: 'Задние сиденья, алькантара',
            clientId: 'c3',
            clientName: 'ИП «Юг Авто»',
            status: 'in_progress',
            amount: 74000,
            due: '2026-03-22',
        },
    ])

    const money = ref<MoneyRow[]>([
        {id: 'm1', label: 'Предоплата — Соколов', kind: 'in', amount: 20000, at: '2026-03-11', jobId: 'j1'},
        {id: 'm2', label: 'Кожа Nero, 12 м', kind: 'out', amount: 16800, at: '2026-03-11'},
        {id: 'm3', label: 'Оплата — Петров', kind: 'in', amount: 4500, at: '2026-03-05', jobId: 'j4'},
        {id: 'm4', label: 'Нитки и клей', kind: 'out', amount: 2100, at: '2026-03-09'},
        {id: 'm5', label: 'Предоплата — Юг Авто', kind: 'in', amount: 90000, at: '2026-03-08', jobId: 'j3'},
    ])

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

    function moveJob(id: string, status: JobStatus) {
        const job = jobs.value.find(j => j.id === id)
        if (job) job.status = status
    }

    return {
        clients,
        jobs,
        money,
        jobsByStatus,
        openJobsCount,
        monthIncome,
        monthExpense,
        monthBalance,
        moveJob,
    }
})
