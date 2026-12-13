import type {Client, Job, MoneyRow} from '~/stores/workspace'

export type ModalKind = 'client' | 'job' | 'money' | null

export interface ConfirmPayload {
    title: string
    message: string
    confirmLabel: string
    danger?: boolean
}

export const useUiStore = defineStore('ui', () => {
    const modal = ref<ModalKind>(null)
    const editingClient = ref<Client | null>(null)
    const editingJob = ref<Job | null>(null)
    const editingMoney = ref<MoneyRow | null>(null)
    const jobPrefill = ref<Partial<Job> | null>(null)
    const moneyJobId = ref<string | null>(null)
    const searchOpen = ref(false)
    const peekJobId = ref<string | null>(null)

    const confirm = ref<ConfirmPayload | null>(null)
    let confirmResolver: ((value: boolean) => void) | null = null

    function openClient(client: Client | null = null) {
        editingClient.value = client
        modal.value = 'client'
    }

    function openJob(job: Job | null = null, prefill: Partial<Job> | null = null) {
        editingJob.value = job
        jobPrefill.value = prefill
        modal.value = 'job'
    }

    function openMoney(row: MoneyRow | null = null, jobId: string | null = null) {
        editingMoney.value = row
        moneyJobId.value = jobId
        modal.value = 'money'
    }

    function closeModal() {
        modal.value = null
        editingClient.value = null
        editingJob.value = null
        editingMoney.value = null
        jobPrefill.value = null
        moneyJobId.value = null
    }

    function toggleSearch(force?: boolean) {
        searchOpen.value = force ?? !searchOpen.value
        if (!searchOpen.value) {
            useWorkspaceStore().globalQuery = ''
        }
    }

    function askConfirm(payload: ConfirmPayload) {
        return new Promise<boolean>((resolve) => {
            confirm.value = payload
            confirmResolver = resolve
        })
    }

    function resolveConfirm(result: boolean) {
        confirm.value = null
        confirmResolver?.(result)
        confirmResolver = null
    }

    return {
        modal,
        editingClient,
        editingJob,
        editingMoney,
        jobPrefill,
        moneyJobId,
        searchOpen,
        peekJobId,
        confirm,
        openClient,
        openJob,
        openMoney,
        closeModal,
        toggleSearch,
        askConfirm,
        resolveConfirm,
    }
})