<script setup lang="ts">
import {JOB_STATUS_LABELS, JOB_STATUSES, type JobStatus} from '@/constants/jobs'
import {PROCESS_KINDS, stagesFor, type ProcessKind} from '@/constants/process'
import {jobEconomics, emptyCosts} from '@/utils/profit'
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
const share = useShareStore()
const tab = ref<'overview' | 'inspect' | 'money' | 'docs'>('overview')
const marks = ref<string[]>([])
const extraOk = ref(false)
const extraOffer = {title: 'Ремонт наполнителя', price: 4500, hours: 2}
const shareUrl = ref('')
const economics = computed(() => job.value
    ? jobEconomics(job.value.amount, paid.value, job.value.costs || emptyCosts())
    : null)
const car = computed(() => job.value?.vehicleId ? fleet.getVehicle(job.value.vehicleId) : null)
const stages = computed(() => stagesFor((job.value?.processKind || 'universal') as ProcessKind))

function setStage(stage: string) {
    if (!job.value) return
    store.saveJob({...job.value, stage})
}

function makeShare() {
    if (!job.value) return
    const link = share.createLink(job.value.id)
    shareUrl.value = `${location.origin}/s/${link.token}`
}

function decideExtra(ok: boolean) {
    extraOk.value = ok
    if (!ok || !job.value) return
    store.saveJob({
        ...job.value,
        amount: job.value.amount + extraOffer.price,
        materials: `${job.value.materials}; ${extraOffer.title} +${extraOffer.price}`.trim(),
    })
    toast.push('Доплата внесена после согласия клиента')
}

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
</script>

<template>
    <div v-if="job" class="page-detail">
        <div class="page-detail__nav">
            <NuxtLink to="/app/orders" class="page-detail__back">К доске заказов</NuxtLink>
            <div class="page-detail__actions">
                <UiButton variant="ghost" @click="printJob">Печать</UiButton>
                <UiButton variant="ghost" @click="ui.openJob(job)">Редактировать</UiButton>
                <UiButton variant="quiet" @click="ui.openMoney(null, job.id)">Записать оплату</UiButton>
                <UiButton variant="ghost" @click="remove">Удалить</UiButton>
            </div>
        </div>

        <section class="page-detail__hero print-job">
            <p class="page-detail__print-shop">{{ settings.shopName }}</p>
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

        <div class="page-detail__actions no-print" style="margin-bottom: 0.5rem">
            <UiButton variant="ghost" :class="{selected: tab === 'overview'}" @click="tab = 'overview'">Обзор</UiButton>
            <UiButton variant="ghost" @click="tab = 'inspect'">Осмотр</UiButton>
            <UiButton variant="ghost" @click="tab = 'money'">Финансы</UiButton>
            <UiButton variant="ghost" @click="tab = 'docs'">Клиенту</UiButton>
        </div>

        <section v-if="tab === 'overview'" class="page-detail__panel no-print">
            <h3 class="page-detail__panel-title">Этапы · {{ PROCESS_KINDS.find(item => item.value === (job.processKind || 'universal'))?.label }}</h3>
            <div style="display: flex; flex-wrap: wrap; gap: 0.35rem">
                <button
                    v-for="stage in stages"
                    :key="stage"
                    type="button"
                    class="ui-button"
                    :style="{outline: job.stage === stage ? '2px solid var(--color-accent)' : ''}"
                    @click="setStage(stage)"
                >{{ stage }}</button>
            </div>
        </section>

        <section v-if="tab === 'inspect'" class="page-detail__panel no-print">
            <h3 class="page-detail__panel-title">Приёмка</h3>
            <InspectionBoard v-model:marks="marks" @pick="(zone) => toast.push(`Зона «${zone}» — можно добавить строку в смету`)" />
        </section>

        <section v-if="tab === 'money' && economics" class="page-detail__panel">
            <h3 class="page-detail__panel-title">Экономика заказа</h3>
            <p>Валовая прибыль {{ formatMoney(economics.profit) }} · маржа {{ economics.margin }}%</p>
            <p>К получению {{ formatMoney(economics.receivable) }} — аванс на прибыль не влияет.</p>
        </section>

        <section v-if="tab === 'docs'" class="page-detail__panel no-print">
            <h3 class="page-detail__panel-title">Ссылка клиенту</h3>
            <UiButton @click="makeShare">Создать ссылку на 7 дней</UiButton>
            <p v-if="shareUrl"><a :href="shareUrl">{{ shareUrl }}</a></p>
            <h3 class="page-detail__panel-title" style="margin-top: 1rem">Допработа</h3>
            <p>{{ extraOffer.title }} за {{ extraOffer.price }} ₽, срок +{{ extraOffer.hours }} ч. Итог изменится только после согласия.</p>
            <div class="page-detail__actions">
                <UiButton :disabled="extraOk" @click="decideExtra(true)">Согласовать</UiButton>
                <UiButton variant="ghost" @click="decideExtra(false)">Отказаться</UiButton>
            </div>
        </section>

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