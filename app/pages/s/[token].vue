<script setup lang="ts">
import {formatMoney} from '~/utils/format'

definePageMeta({layout: 'marketing'})

const route = useRoute()
const store = useWorkspaceStore()
const share = useShareStore()
const payload = ref<Record<string, unknown> | null>(null)
const error = ref('')

onMounted(async () => {
    const token = String(route.params.token)
    try {
        payload.value = await $fetch(`/api/share/${token}`)
        return
    }
    catch {
        const local = share.find(token)
        const job = local ? store.getJob(local.jobId) : null
        if (!job) {
            error.value = 'Ссылка истекла или недействительна'
            return
        }
        payload.value = {
            shop: useSettingsStore().shopName,
            title: job.title,
            status: job.status,
            stage: job.stage,
            due: job.due,
            amount: job.amount,
            paid: store.paidForJob(job.id),
            debt: store.jobDebt(job.id),
            clientName: job.clientName,
            estimate: job.estimate,
            car: job.vehicleId ? useFleetStore().getVehicle(job.vehicleId) : null,
        }
    }
})
</script>

<template>
    <main style="max-width: 36rem; margin: 2rem auto; padding: 1.5rem">
        <p v-if="error">{{ error }}</p>
        <article v-else-if="payload">
            <p>{{ payload.shop }}</p>
            <h1>{{ payload.title }}</h1>
            <p>{{ payload.clientName }}</p>
            <p>К оплате {{ formatMoney(Number(payload.amount || 0)) }}, внесено {{ formatMoney(Number(payload.paid || 0)) }}, долг {{ formatMoney(Number(payload.debt || 0)) }}</p>
            <p>Этап {{ payload.stage || payload.status }} · выдача {{ payload.due }}</p>
            <p v-if="payload.car">{{ (payload.car as {make?: string; model?: string}).make }} {{ (payload.car as {model?: string}).model }}</p>
        </article>
        <p v-else>Открываем заказ…</p>
    </main>
</template>
