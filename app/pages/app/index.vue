<script setup lang="ts">
import {formatDay, formatMoney} from '~/utils/format'
import {JOB_STATUS_LABELS} from '@/constants/jobs'

const store = useWorkspaceStore()
const settings = useSettingsStore()
const ui = useUiStore()
const lateOnly = ref(false)
const jobs = computed(() => lateOnly.value ? store.overdueJobs : store.priorityJobs)
const period = {week: '7 дней', month: 'Месяц', all: 'Всё время'}
</script>

<template>
    <div class="today">
        <p v-if="settings.workspaceMode === 'demo'" class="today-demo">
            Это учебный пример, не кабинет мастерской.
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
                <div><span>К получению по заказам</span>{{ formatMoney(store.totalReceivable) }}</div>
            </div>
        </section>
        <div class="shortcuts">
            <button @click="ui.openClient()"><Glyph name="clients" />Добавить клиента</button>
            <button @click="ui.openMoney()"><Glyph name="money" />Записать операцию</button>
            <NuxtLink to="/app/estimate"><Glyph name="estimate" />Составить смету</NuxtLink>
        </div>
        <HowTo />
        <p v-if="settings.guideDismissed" class="today-hint">
            <button type="button" @click="settings.showGuide()">Как пользоваться</button>
            <span v-if="settings.workspaceMode === 'demo'">Сейчас открыт пример. Свой кабинет — в настройках.</span>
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
        <section class="suppliers">
            <header><h2>Материалы и идеи</h2><NuxtLink to="/app/settings">Изменить <Glyph name="settings" /></NuxtLink></header>
            <ResourceLinks />
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/today';
</style>
