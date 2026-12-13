<script setup lang="ts">
import type {MoneyPeriod} from '@/stores/settings'
import {formatDay, formatMoney} from '~/utils/format'

import {todayIso} from '@/utils/id'

const store = useWorkspaceStore()
const settings = useSettingsStore()
const ui = useUiStore()
const toast = useToastStore()
const ops = useOpsStore()
const transferAmount = ref(1000)

const periods: {value: MoneyPeriod; label: string}[] = [
    {value: 'month', label: 'Месяц'},
    {value: 'week', label: '7 дней'},
    {value: 'all', label: 'Всё'},
]

const rows = computed(() => {
    if (settings.moneyPeriod === 'all') return store.money
    return store.moneyInPeriod
})

const debts = computed(() => store.jobs.map(job => ({
    job, due:store.jobDebt(job.id), paid:store.paidForJob(job.id),
})).filter(row => row.due > 0).sort((a,b) => b.due - a.due))
const selected = ref('')
const category = ref('all')
const categories = {all:'Все', payments:'Оплаты заказов', other:'Прочие поступления', expenses:'Расходы'}
watch(() => settings.moneyPeriod, () => { selected.value = '' })
const filtered = computed(() => rows.value.filter(row => {
    const kind = row.kind === 'out' ? 'expenses' : row.jobId ? 'payments' : 'other'
    return row.at.startsWith(selected.value) && (category.value === 'all' || category.value === kind)
}).sort((a,b) => b.at.localeCompare(a.at)))

async function correctRow(id: string) {
    const ok = await ui.askConfirm({
        title: 'Сторнировать запись',
        message: 'Проведённую сумму не удаляем: появится корректировка с историей.',
        confirmLabel: 'Сторнировать',
        danger: true,
    })
    if (!ok) return
    store.correctMoney(id)
    toast.push('Корректировка записана', 'neutral')
}
</script>

<template>
    <div class="page-money">
        <div class="page-money__period">
            <button
                v-for="item in periods"
                :key="item.value"
                type="button"
                class="page-money__period-btn"
                :class="{'page-money__period-btn_active': settings.moneyPeriod === item.value}"
                @click="settings.setMoneyPeriod(item.value)"
            >
                {{ item.label }}
            </button>
        </div>

        <section class="page-money__summary stagger">
            <div class="page-money__summary-cell">
                <p class="page-money__summary-label">Поступления</p>
                <p class="page-money__summary-value page-money__summary-value_in">
                    {{ formatMoney(store.periodIncome) }}
                </p>
            </div>
            <div class="page-money__summary-cell">
                <p class="page-money__summary-label">Расходы</p>
                <p class="page-money__summary-value page-money__summary-value_out">
                    {{ formatMoney(store.periodExpense) }}
                </p>
            </div>
            <div class="page-money__summary-cell page-money__summary-cell_lead">
                <p class="page-money__summary-label">Изменение за период</p>
                <p class="page-money__summary-value">
                    {{ formatMoney(store.periodBalance) }}
                </p>
            </div>
        </section>

        <CashChart v-model="selected" :rows="rows" :period="settings.moneyPeriod" />
        <details class="receivables" :open="debts.length > 0">
            <summary>К получению по всем заказам · {{ formatMoney(store.totalReceivable) }}</summary>
            <div class="debt-list">
                <NuxtLink v-for="{job,due,paid} in debts" :key="job.id" :to="'/app/orders/' + job.id">
                    <div><strong>{{ job.title }}</strong><small>{{ job.clientName }} · срок {{ formatDay(job.due) }}</small></div>
                    <div>
                        <small>Оплачено {{ formatMoney(paid) }} из {{ formatMoney(job.amount) }}</small>
                        <progress :value="paid" :max="job.amount || 1" :aria-label="'Оплата заказа ' + job.title" />
                    </div>
                    <b>{{ formatMoney(due) }}</b>
                </NuxtLink>
                <p v-if="!debts.length">Все заказы оплачены.</p>
            </div>
        </details>
        <p class="page-money__note">
            Счета мастерской
            <span v-for="account in ops.balances()" :key="account.id"> {{ account.title }} {{ formatMoney(account.balance) }}.</span>
            Перевод между своими счетами не увеличивает выручку.
        </p>
        <UiButton variant="ghost" @click="ops.addLedger({accountId: 'acc-cash', counterpartyAccountId: 'acc-card', amount: transferAmount, at: todayIso(), kind: 'transfer', label: 'С сейфа на карту'})">Перевести 1 000 ₽ на карту</UiButton>
        <section class="page-money__ledger">
            <header class="page-money__ledger-head">
                <h2 class="page-money__ledger-title">Лента операций{{ selected ? ' · ' + selected.split('-').reverse().join('.') : '' }}</h2>
                <UiButton variant="ghost" @click="ui.openMoney()">Добавить запись</UiButton>
            </header>
            <div class="page-money__period">
                <button v-for="(label,key) in categories" :key="key" class="page-money__period-btn"
                    type="button" :aria-pressed="category === key"
                    :class="{'page-money__period-btn_active':category === key}" @click="category = key">{{ label }}</button>
            </div>
            <ul class="stagger">
                <li v-for="row in filtered" :key="row.id" class="page-money__op">
                    <span
                        class="page-money__op-mark"
                        :class="row.kind === 'in' ? 'page-money__op-mark_in' : 'page-money__op-mark_out'"
                        aria-hidden="true"
                    />
                    <button type="button" class="page-money__op-body" @click="ui.openMoney(row)">
                        <p class="page-money__op-label">{{ row.label }}</p>
                        <p class="page-money__op-meta">
                            {{ formatDay(row.at) }}
                            <NuxtLink
                                v-if="row.jobId"
                                :to="`/app/orders/${row.jobId}`"
                                class="page-money__op-link"
                                @click.stop
                            >
                                · заказ
                            </NuxtLink>
                        </p>
                    </button>
                    <p
                        class="page-money__op-amount"
                        :class="row.kind === 'in' ? 'page-money__op-amount_in' : 'page-money__op-amount_out'"
                    >
                        {{ row.kind === 'in' ? '+' : '−' }}{{ formatMoney(row.amount) }}
                    </p>
                    <button
                        type="button"
                        class="page-money__op-remove"
                        aria-label="Сторнировать"
                        @click="correctRow(row.id)"
                    >
                        Сторно
                    </button>
                </li>
            </ul>
            <p v-if="!filtered.length" class="page-money__empty">Нет операций по выбранным условиям.</p>
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/money' as *;
</style>
<style scoped>
.receivables { border-radius:16px; background:var(--color-sheet-raised); padding:20px; border:1px solid var(--color-line-soft) }
summary { font-size:17px; font-weight:600; cursor:pointer }
.debt-list { max-height:310px; overflow:auto; margin-top:12px }
.debt-list a { display:grid; grid-template-columns: 1fr 1fr minmax(100px,auto); gap:16px; align-items:center; padding:14px 6px; border-top:1px solid var(--color-line-soft); font-size:14px; overflow-wrap:anywhere }
.debt-list a:hover { color:var(--color-accent) }
.debt-list small { display:block; font-size:12px; margin-top:4px; color:var(--color-muted) }
.debt-list progress { width:100%; height:9px; accent-color:var(--color-accent) }
.debt-list b { text-align:right }
@media(max-width:680px) {
    .debt-list a { grid-template-columns:1fr auto; gap:6px }
    .debt-list a div:nth-child(2) { grid-row:2; grid-column:1/-1 }
}
</style>
