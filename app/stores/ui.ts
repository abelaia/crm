import type {Client, Job, MoneyRow} from '~/stores/workspace'

export type ModalKind = 'client' | 'job' | 'money' | null

export const useUiStore = defineStore('ui', () => {
    const modal = ref<ModalKind>(null)
    const editingClient = ref<Client | null>(null)
    const editingJob = ref<Job | null>(null)
    const editingMoney = ref<MoneyRow | null>(null)
    const jobPrefill = ref<Partial<Job> | null>(null)
    const moneyJobId = ref<string | null>(null)
    const searchOpen = ref(false)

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
    }

    return {
        modal,
        editingClient,
        editingJob,
        editingMoney,
        jobPrefill,
        moneyJobId,
        searchOpen,
        openClient,
        openJob,
        openMoney,
        closeModal,
        toggleSearch,
    }
})
