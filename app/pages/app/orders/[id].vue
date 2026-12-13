<script setup lang="ts">
import {JOB_STATUS_LABELS, JOB_STATUSES, type JobStatus} from '@/constants/jobs'
import {formatDay, formatMoney} from '~/utils/format'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceStore()
const ui = useUiStore()
const toast = useToastStore()
const settings = useSettingsStore()

const jobId = computed(() => String(route.params.id))
const job = computed(() => store.getJob(jobId.value))
const paid = computed(() => (job.value ? store.paidForJob(job.value.id) : 0))
const debt = computed(() => (job.value ? store.jobDebt(job.value.id) : 0))
const overpay = computed(() => (job.value ? store.jobOverpay(job.value.id) : 0))
const money = computed(() => (job.value ? store.moneyForJob(job.value.id) : []))
const fleet = useFleetStore()
const prefs = usePrefsStore()
watch(job, (value) => {
    if (value) prefs.remember('job', value.id, value.title)
}, {immediate: true})
const car = computed(() => job.value?.vehicleId ? fleet.getVehicle(job.value.vehicleId) : null)

function onStatus(event: Event) {
    if (!job.value) return
    store.moveJob(job.value.id, (event.target as HTMLSelectElement).value as JobStatus)
    toast.push('Статус обновлён', 'neutral')
}

async function remove() {
    if (!job.value) return
    const ok = await ui.askConfirm({
        title: 'Удалить заказ',
        message: 'Карточка исчезнет с доски. Связанные платежи останутся в кассе без привязки.',
        confirmLabel: 'Удалить',
        danger: true,
    })
    if (!ok) return
    store.removeJob(job.value.id)
    toast.push('Заказ удалён', 'neutral')
    router.push('/app/orders')
}

function printJob() {
    window.print()
}
const art = computed(() => jobVisual(job.value, car.value))
</script>

<template>
    <div v-if="job" class="page-detail">
        <div class="page-detail__nav">
            <NuxtLink to="/app/orders" class="page-detail__back">К доске заказов</NuxtLink>
            <div class="page-detail__actions">
                <UiButton variant="ghost" @click="printJob">Печать</UiButton>
                <UiButton variant="ghost" @click="ui.openJob(job)">Редактировать</UiButton>
                <UiButton variant="quiet" @click="ui.openMoney(null, job.id)">Записать оплату</UiButton>
                <UiButton variant="ghost" @click="prefs.pin(job.id)">Закрепить</UiButton>
                <NuxtLink class="page-detail__back" :to="`/show/${job.id}`">Показ клиенту</NuxtLink>
                <UiButton variant="ghost" @click="remove">Удалить</UiButton>
            </div>
        </div>

        <section class="page-detail__hero print-job">
            <p class="page-detail__print-shop">{{ settings.shopName }}</p>
            <VehicleArt v-if="art" :value="art" />
            <h2 class="page-detail__title">{{ job.title }}</h2>
            <p class="page-detail__lead">
                <NuxtLink :to="`/app/clients/${job.clientId}`" class="page-detail__back">
                    {{ job.clientName }}
                </NuxtLink>
                <span v-if="car"> · <NuxtLink :to="`/app/cars/${car.id}`">{{ car.make }} {{ car.model }} {{ car.plate }}</NuxtLink></span>
                <span v-else> · без автомобиля</span>
            </p>
            <div class="page-detail__meta">
                <span class="page-detail__amount">{{ formatMoney(job.amount) }}</span>
                <span>до {{ formatDay(job.due) }}</span>
                <span>этап: {{ JOB_STATUS_LABELS[job.status] }}</span>
                <span>оплачено {{ formatMoney(paid) }}</span>
                <span v-if="debt">к получению {{ formatMoney(debt) }}</span>
                <span v-if="overpay">переплата {{ formatMoney(overpay) }}</span>
            </div>
            <section v-if="job.estimate?.lines?.length" class="page-detail__estimate print-job">
                <h3 class="page-detail__panel-title">Смета · версия {{ job.estimate.version }}</h3>
                <table class="page-detail__table">
                    <thead>
                        <tr>
                            <th>Позиция</th>
                            <th>Кол-во</th>
                            <th>Цена</th>
                            <th>Сумма</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="line in job.estimate.lines" :key="line.id">
                            <td>{{ line.title }}</td>
                            <td>{{ line.qty }} {{ line.unit }}</td>
                            <td>{{ formatMoney(line.price) }}</td>
                            <td>{{ formatMoney(line.sum) }}</td>
                        </tr>
                    </tbody>
                </table>
                <p class="page-detail__lead">Скидка {{ job.estimate.discountPercent }}% · итог {{ formatMoney(job.estimate.total) }}</p>
            </section>
            <p v-else-if="job.materials" class="page-detail__lead page-detail__materials">
                {{ job.materials }}
            </p>
            <label class="ui-field page-detail__status no-print" style="margin-top: 1rem; margin-bottom: 0; max-width: 16rem">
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

        <JobWorkspace :job="job" />

        <section class="page-detail__panel print-job">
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
@use '@/assets/styles/print' as *;
</style>