<script setup lang="ts">
import {JOB_STATUS_LABELS, JOB_STATUSES, type JobStatus} from '@/constants/jobs'
import {formatDay, formatMoney} from '~/utils/format'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceStore()
const ui = useUiStore()

const jobId = computed(() => String(route.params.id))
const job = computed(() => store.getJob(jobId.value))
const paid = computed(() => (job.value ? store.paidForJob(job.value.id) : 0))
const debt = computed(() => (job.value ? Math.max(0, job.value.amount - paid.value) : 0))
const money = computed(() => (job.value ? store.moneyForJob(job.value.id) : []))

function onStatus(event: Event) {
    if (!job.value) return
    store.moveJob(job.value.id, (event.target as HTMLSelectElement).value as JobStatus)
}

function remove() {
    if (!job.value) return
    store.removeJob(job.value.id)
    router.push('/app/orders')
}
</script>

<template>
    <div v-if="job" class="page-detail">
        <div class="page-detail__nav">
            <NuxtLink to="/app/orders" class="page-detail__back">К доске заказов</NuxtLink>
            <div class="page-detail__actions">
                <UiButton variant="ghost" @click="ui.openJob(job)">Редактировать</UiButton>
                <UiButton
                    variant="quiet"
                    @click="ui.openMoney(null, job.id)"
                >
                    Записать оплату
                </UiButton>
                <UiButton variant="ghost" @click="remove">Удалить</UiButton>
            </div>
        </div>

        <section class="page-detail__hero">
            <h2 class="page-detail__title">{{ job.title }}</h2>
            <p class="page-detail__lead">
                <NuxtLink :to="`/app/clients/${job.clientId}`" class="page-detail__back">
                    {{ job.clientName }}
                </NuxtLink>
            </p>
            <div class="page-detail__meta">
                <span class="page-detail__amount">{{ formatMoney(job.amount) }}</span>
                <span>до {{ formatDay(job.due) }}</span>
                <span>{{ JOB_STATUS_LABELS[job.status] }}</span>
                <span>оплачено {{ formatMoney(paid) }}</span>
                <span v-if="debt">долг {{ formatMoney(debt) }}</span>
            </div>
            <p v-if="job.materials" class="page-detail__lead" style="margin-top: 0.85rem">
                {{ job.materials }}
            </p>
            <label class="ui-field" style="margin-top: 1rem; margin-bottom: 0; max-width: 16rem">
                <span class="ui-field__label">Статус</span>
                <select class="ui-field__control" :value="job.status" @change="onStatus">
                    <option
                        v-for="status in JOB_STATUSES"
                        :key="status.value"
                        :value="status.value"
                    >
                        {{ status.label }}
                    </option>
                </select>
            </label>
        </section>

        <section class="page-detail__panel">
            <h3 class="page-detail__panel-title">Движения по заказу</h3>
            <div v-if="money.length" class="page-detail__list">
                <div v-for="row in money" :key="row.id" class="page-detail__row">
                    <div>
                        <p class="page-detail__row-title">{{ row.label }}</p>
                        <p class="page-detail__row-meta">{{ formatDay(row.at) }}</p>
                    </div>
                    <span class="page-detail__amount">
                        {{ row.kind === 'in' ? '+' : '−' }}{{ formatMoney(row.amount) }}
                    </span>
                </div>
            </div>
            <p v-else class="page-detail__empty">Пока нет связанных оплат или расходов.</p>
        </section>
    </div>
    <div v-else class="page-detail__missing">
        Заказ не найден.
        <div style="margin-top: 1rem">
            <NuxtLink to="/app/orders" class="page-detail__back">К доске</NuxtLink>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/detail' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
