<script setup lang="ts">
import {formatDay, formatMoney} from '~/utils/format'
import {JOB_STATUS_LABELS} from '@/constants/jobs'
import {parseVoiceDraft, resolveClientHint} from '@/utils/voiceDraft'

const store = useWorkspaceStore()
const settings = useSettingsStore()
const ui = useUiStore()

const lateOnly = ref(false)
const jobs = computed(() => lateOnly.value ? store.overdueJobs : store.priorityJobs)
const period = {week: '7 дней', month: 'Месяц', all: 'Всё время'}
const voice = ref('')
const voiceNote = ref('')

function applyVoice() {
    const draft = parseVoiceDraft(voice.value)
    const {matches, needsChoice} = resolveClientHint(store.clients, draft.clientHint.replace(/я$/, 'й').replace(/а$/, ''))
    if (needsChoice) {
        voiceNote.value = 'Несколько клиентов с таким именем — выберите вручную. Платёж сам не проводится.'
        ui.openJob(null, {title: draft.title, amount: draft.amount, due: draft.due})
        return
    }
    voiceNote.value = draft.needsConfirmPayment
        ? `Черновик: ${draft.title}, ${draft.due}. Предоплату ${draft.prepay} ₽ запишите в кассе сами.`
        : `Черновик: ${draft.title}`
    ui.openJob(null, {
        title: draft.title,
        amount: draft.amount,
        due: draft.due,
        clientId: matches[0]?.id,
        materials: draft.vehicleHint,
    })
}
</script>

<template>
    <div class="today">
        <p v-if="settings.workspaceMode === 'demo'" class="today-demo">
            Демо-режим
            <NuxtLink to="/app/settings">Начать свои записи</NuxtLink>
        </p>
        <section class="balance">
            <div class="period">Изменение за период
                <select v-model="settings.moneyPeriod" aria-label="Период кассы">
                    <option v-for="(label, key) in period" :key="key" :value="key">{{ label }}</option>
                </select>
            </div>
            <NuxtLink to="/app/money">{{ formatMoney(store.periodBalance) }} <Glyph name="next" /></NuxtLink>
            <div class="flow">
                <div><span><Glyph name="down" /> Приход</span>{{ formatMoney(store.periodIncome) }}</div>
                <div><span><Glyph name="up" /> Расход</span>{{ formatMoney(store.periodExpense) }}</div>
                <div><span>К получению</span>{{ formatMoney(store.totalReceivable) }}</div>
            </div>
        </section>
        <ShiftOverview />
        <div class="shortcuts" role="group" aria-label="Быстрые действия">
            <button type="button" aria-haspopup="dialog" @click="ui.openClient()">
                <img src="/brand/actions/client.svg" alt="" width="28" height="28">
                <span>Добавить клиента</span>
                <Glyph name="plus" />
            </button>
            <button type="button" aria-haspopup="dialog" @click="ui.openMoney()">
                <img src="/brand/actions/operation.svg" alt="" width="28" height="28">
                <span>Записать операцию</span>
                <Glyph name="plus" />
            </button>
            <NuxtLink to="/app/estimate">
                <img src="/brand/actions/estimate.svg" alt="" width="28" height="28">
                <span>Составить смету</span>
                <Glyph name="up" />
            </NuxtLink>
        </div>
        <form class="phrase" @submit.prevent="applyVoice">
            <input required aria-label="Описание заказа" v-model="voice" class="ui-field__control" placeholder="Запиши Андрея на пятницу к десяти…">
            <UiButton type="submit">Создать черновик</UiButton>
            <p v-if="voiceNote" style="grid-column: 1 / -1">{{ voiceNote }}</p>
        </form>
        <p v-if="usePrefsStore().state.recents.length" class="today-hint">
            Недавние:
            <NuxtLink
                v-for="item in usePrefsStore().state.recents.slice(0, 5)"
                :key="item.id"
                :to="item.kind === 'job' ? `/app/orders/${item.id}` : item.kind === 'car' ? `/app/cars/${item.id}` : `/app/clients/${item.id}`"
            >{{ item.title }}</NuxtLink>
        </p>
        <div class="daily-grid">
            <section>
                <header><h2>Ближайшие заказы</h2><NuxtLink to="/app/orders">На доску <Glyph name="up" /></NuxtLink></header>
                <div class="filters">
                    <button :aria-pressed="!lateOnly" @click="lateOnly = false">Открытые · {{ store.openJobsCount }}</button>
                    <button :aria-pressed="lateOnly" @click="lateOnly = true">Просрочено · {{ store.overdueJobs.length }}</button>
                </div>
                <ul>
                    <li v-for="job in jobs.slice(0, 6)" :key="job.id">
                        <NuxtLink :to="'/app/orders/' + job.id" class="record">
                            <div>{{ job.title }}<small>{{ job.clientName }}</small></div>
                            <span class="state" :class="job.status">{{ JOB_STATUS_LABELS[job.status] }}</span>
                            <strong>{{ lateOnly ? 'Долг ' : '' }}{{ formatMoney(lateOnly ? store.jobDebt(job.id) : job.amount) }}
                                <small :class="{late: store.overdueJobs.some(j => j.id === job.id)}">
                                    до {{ formatDay(job.due) }}
                                </small>
                            </strong>
                        </NuxtLink>
                    </li>
                </ul>
                <p v-if="!jobs.length">
                    {{ lateOnly ? 'Просроченных заказов нет' : 'Открытых заказов пока нет — создайте первый через «Новый заказ»' }}
                </p>
            </section>
            <section>
                <header><h2>Операции</h2><NuxtLink to="/app/money">Все <Glyph name="up" /></NuxtLink></header>
                <ul>
                    <li v-for="row in store.money.slice(0, 5)" :key="row.id" class="record" :class="row.kind">
                        <Glyph :name="row.kind === 'in' ? 'down' : 'up'" />
                        <div>{{ row.label }}<small>{{ formatDay(row.at) }}</small></div>
                        <strong>{{ row.kind === 'in' ? '+' : '−' }}{{ formatMoney(row.amount) }}</strong>
                    </li>
                </ul>
                <p v-if="!store.money.length">Операций пока нет</p>
            </section>
        </div>
        <HowTo />
        <p v-if="settings.guideDismissed" class="today-hint">
            <button type="button" @click="settings.showGuide()">Как пользоваться</button>
            <span v-if="settings.workspaceMode === 'demo'">Сейчас открыт пример. Свой кабинет — в настройках.</span>
        </p>
        <p class="today-hint">
            <NuxtLink to="/app/stock">Склад</NuxtLink> ·
            <NuxtLink to="/app/leads">Обращения</NuxtLink> ·
            <NuxtLink to="/app/analytics">Аналитика</NuxtLink> ·
            <NuxtLink to="/app/portfolio">Портфолио</NuxtLink> ·
            <NuxtLink to="/app/trim">Примерка</NuxtLink> ·
            <NuxtLink to="/book">Запись с сайта</NuxtLink>
        </p>
        <section class="suppliers">
            <header><h2>Материалы и идеи</h2></header>
            <ResourceLinks />
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/today';
</style>
