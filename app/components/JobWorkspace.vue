<script setup lang="ts">
import type {Job} from '~/stores/workspace'
import {PROCESS_KINDS, stagesFor, type ProcessKind} from '@/constants/process'
import {ZONE_WORK} from '@/constants/inspection'
import {jobEconomics, emptyCosts, type JobCosts} from '@/utils/profit'
import {formatDay, formatMoney} from '~/utils/format'
import {atelierDefaults} from '@/utils/estimateVariants'

const props = defineProps<{job: Job}>()
const store = useWorkspaceStore()
const ops = useOpsStore()
const share = useShareStore()
const toast = useToastStore()
const tab = ref('overview')
const marks = ref<string[]>([])
const shareUrl = ref('')
const message = ref('')
const compare = ref(50)
const costs = reactive<JobCosts>({...(props.job.costs || emptyCosts())})
const extra = computed(() => ops.state.extras.find(item => item.jobId === props.job.id && item.status === 'pending'))
const photos = computed(() => ops.state.photos.filter(item => item.jobId === props.job.id))
const intake = computed(() => photos.value.filter(item => item.group === 'intake'))
const result = computed(() => photos.value.filter(item => item.group === 'result'))
const paid = computed(() => store.paidForJob(props.job.id))
const economics = computed(() => jobEconomics(props.job.amount, paid.value, props.job.costs || emptyCosts()))
const stages = computed(() => stagesFor((props.job.processKind || 'universal') as ProcessKind))
const similar = computed(() => store.jobs.filter(row => row.id !== props.job.id && row.title.split(' ')[0] === props.job.title.split(' ')[0]).slice(0, 4))
const tabs = [
    ['overview', 'Обзор'],
    ['works', 'Работы'],
    ['estimate', 'Смета'],
    ['photos', 'Фото'],
    ['materials', 'Материалы'],
    ['money', 'Финансы'],
    ['docs', 'Документы'],
    ['history', 'История'],
] as const

function setStage(stage: string) {
    store.saveJob({...props.job, stage})
}

function onZone(zone: string) {
    const work = ZONE_WORK[zone] || `Работа по зоне ${zone}`
    ops.addMark({jobId: props.job.id, zoneId: zone, note: 'Отмечено на схеме', work})
    toast.push(`${work} — строка готова к смете`)
}

function addZoneToEstimate() {
    const last = ops.state.marks.find(item => item.jobId === props.job.id)
    if (!last) return
    store.saveJob({
        ...props.job,
        materials: [props.job.materials, last.work].filter(Boolean).join('; '),
    })
}

function saveCosts() {
    store.saveJob({...props.job, costs: {...costs}})
    toast.push('Затраты сохранены, оплата клиента не меняется')
}

function onFile(event: Event, group: 'intake' | 'process' | 'result', zoneId?: string) {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
        ops.addPhoto({jobId: props.job.id, group, public: group !== 'process', src: String(reader.result), zoneId})
    }
    reader.readAsDataURL(file)
}

function makeShare() {
    shareUrl.value = `${location.origin}/s/${share.createLink(props.job.id).token}`
}

function startExtra() {
    ops.offerExtra(props.job.id, 'Ремонт наполнителя', 4500, 2)
}

function decide(accept: boolean) {
    if (!extra.value) return
    const row = ops.decideExtra(extra.value.id, accept)
    if (row?.status === 'accepted') {
        store.saveJob({
            ...props.job,
            amount: props.job.amount + row.price,
            materials: `${props.job.materials}; ${row.title} v${row.version}`.trim(),
        })
        toast.push('Итог изменён после согласия')
    }
    else toast.push('Отказ. Сумма заказа прежняя', 'neutral')
}

function send() {
    if (!message.value.trim()) return
    ops.addMessage(props.job.id, 'shop', message.value)
    message.value = ''
}

function applyVariant(id: string) {
    const variant = atelierDefaults().find(item => item.id === id)
    if (!variant) return
    store.saveJob({...props.job, title: `${props.job.title} · ${variant.title}`, amount: variant.total, materials: variant.note})
}

function printKind() {
    window.print()
}
</script>

<template>
    <div>
        <div class="page-detail__actions no-print" style="flex-wrap: wrap">
            <UiButton v-for="[id, label] in tabs" :key="id" variant="ghost" @click="tab = id">{{ label }}</UiButton>
        </div>

        <section v-if="tab === 'overview'" class="page-detail__panel">
            <h3 class="page-detail__panel-title">Этапы · {{ PROCESS_KINDS.find(item => item.value === (job.processKind || 'universal'))?.label }}</h3>
            <div style="display: flex; flex-wrap: wrap; gap: 0.35rem">
                <button v-for="stage in stages" :key="stage" type="button" class="ui-button" @click="setStage(stage)">{{ stage }}</button>
            </div>
            <p class="page-detail__empty">Перед выдачей пройдите «Проверка» и «Выдача».</p>
        </section>

        <section v-if="tab === 'works'" class="page-detail__panel no-print">
            <h3 class="page-detail__panel-title">Осмотр</h3>
            <InspectionBoard v-model:marks="marks" @pick="onZone" />
            <UiButton @click="addZoneToEstimate">Добавить зону в смету</UiButton>
            <ul>
                <li v-for="mark in ops.state.marks.filter(item => item.jobId === job.id)" :key="mark.id">{{ mark.work }} — {{ mark.note }}</li>
            </ul>
        </section>

        <section v-if="tab === 'estimate'" class="page-detail__panel">
            <h3 class="page-detail__panel-title">Варианты</h3>
            <div class="page-detail__actions">
                <UiButton v-for="item in atelierDefaults()" :key="item.id" variant="ghost" @click="applyVariant(item.id)">
                    {{ item.title }} · {{ formatMoney(item.total) }} · {{ item.days }} дн.
                </UiButton>
            </div>
            <p v-if="job.estimate">Зафиксированная смета v{{ job.estimate.version }}, прайс сейчас её не меняет.</p>
        </section>

        <section v-if="tab === 'photos'" class="page-detail__panel no-print">
            <h3 class="page-detail__panel-title">Фото</h3>
            <label>Приёмка <input type="file" accept="image/*" @change="onFile($event, 'intake')"></label>
            <label>Процесс <input type="file" accept="image/*" @change="onFile($event, 'process')"></label>
            <label>Результат <input type="file" accept="image/*" @change="onFile($event, 'result')"></label>
            <div v-if="intake[0] && result[0]" class="compare">
                <p>До / после</p>
                <input v-model.number="compare" type="range" min="0" max="100">
                <div style="position: relative; max-width: 22rem; overflow: hidden">
                    <img :src="result[0].src" alt="" style="width: 100%; display: block">
                    <img :src="intake[0].src" alt="" :style="{position: 'absolute', inset: 0, width: '100%', clipPath: `inset(0 ${100 - compare}% 0 0)`}">
                </div>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem">
                <img v-for="photo in photos" :key="photo.id" :src="photo.src" alt="" width="96" height="72" :style="{objectFit: 'cover', borderRadius: '8px', opacity: photo.public ? 1 : 0.55}">
            </div>
        </section>

        <section v-if="tab === 'materials'" class="page-detail__panel">
            <h3 class="page-detail__panel-title">Материалы заказа</h3>
            <p>{{ job.materials || 'Позиции не указаны' }}</p>
            <NuxtLink to="/app/stock">Открыть склад</NuxtLink>
        </section>

        <section v-if="tab === 'money'" class="page-detail__panel">
            <h3 class="page-detail__panel-title">Экономика</h3>
            <p>Валовая прибыль {{ formatMoney(economics.profit) }} · {{ economics.margin }}%. К получению {{ formatMoney(economics.receivable) }}.</p>
            <p v-if="economics.profit < 0">Заказ убыточный — не списывайте и не публикуйте без подтверждения.</p>
            <div style="display: grid; gap: 0.4rem; max-width: 16rem">
                <input v-model.number="costs.materials" class="ui-field__control" type="number" placeholder="Материалы">
                <input v-model.number="costs.labor" class="ui-field__control" type="number" placeholder="Работа">
                <input v-model.number="costs.contractors" class="ui-field__control" type="number" placeholder="Подрядчики">
                <input v-model.number="costs.other" class="ui-field__control" type="number" placeholder="Прочее">
            </div>
            <UiButton @click="saveCosts">Сохранить затраты</UiButton>
        </section>

        <section v-if="tab === 'docs'" class="page-detail__panel">
            <h3 class="page-detail__panel-title">Документы и клиент</h3>
            <div class="page-detail__actions">
                <UiButton @click="printKind">Печать наряда / акта / гарантии</UiButton>
                <UiButton @click="makeShare">Ссылка на 7 дней</UiButton>
                <UiButton variant="ghost" @click="startExtra">Предложить доплату 4 500 ₽</UiButton>
            </div>
            <p v-if="shareUrl"><a :href="shareUrl">{{ shareUrl }}</a></p>
            <template v-if="extra">
                <p>{{ extra.title }} · v{{ extra.version }} · +{{ extra.hours }} ч. Это не ЭЦП, а фиксация решения в журнале.</p>
                <UiButton @click="decide(true)">Согласовать</UiButton>
                <UiButton variant="ghost" @click="decide(false)">Отказаться</UiButton>
            </template>
            <div class="print-job">
                <h3>Заказ-наряд</h3>
                <p>{{ job.title }} · {{ job.clientName }} · {{ formatMoney(job.amount) }}</p>
                <h3>Акт</h3>
                <p>Работы выполнены, претензий по комплектности нет.</p>
                <h3>Гарантия</h3>
                <p>Гарантия на пошив 6 месяцев при обычной эксплуатации.</p>
            </div>
            <form @submit.prevent="send">
                <input v-model="message" class="ui-field__control" placeholder="Сообщение клиенту">
                <UiButton type="submit">Записать сообщение</UiButton>
            </form>
            <p v-for="row in ops.state.messages.filter(item => item.jobId === job.id)" :key="row.id">{{ row.from }}: {{ row.text }}</p>
        </section>

        <section v-if="tab === 'history'" class="page-detail__panel">
            <h3 class="page-detail__panel-title">Похожие заказы</h3>
            <NuxtLink v-for="row in similar" :key="row.id" :to="`/app/orders/${row.id}`" class="page-detail__row">
                <span>{{ row.title }}</span><span>{{ formatDay(row.due) }}</span>
            </NuxtLink>
            <p v-if="!similar.length" class="page-detail__empty">Похожих заказов нет.</p>
        </section>
    </div>
</template>
