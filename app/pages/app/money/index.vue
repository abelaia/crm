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
        <section class="page-money__summary stagger">
            <div class="page-money__summary-cell">
                <p class="page-money__summary-label">Пришло</p>
                <p class="page-money__summary-value page-money__summary-value_in">
                    {{ formatMoney(store.periodIncome) }}
                </p>
            </div>
            <div class="page-money__summary-cell">
                <p class="page-money__summary-label">Ушло</p>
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

        <p class="page-money__note">
            К получению по заказам ({{ formatMoney(store.totalReceivable) }}) не зависит от периода кассы.
            Счета:
            <span v-for="account in ops.balances()" :key="account.id"> {{ account.title }} {{ formatMoney(account.balance) }}.</span>
            Перевод между своими счетами не увеличивает выручку.
        </p>
        <UiButton variant="ghost" @click="ops.addLedger({accountId: 'acc-cash', counterpartyAccountId: 'acc-card', amount: transferAmount, at: todayIso(), kind: 'transfer', label: 'С сейфа на карту'})">Перевести 1 000 ₽ на карту</UiButton>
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

        <section class="page-money__ledger">
            <header class="page-money__ledger-head">
                <h2 class="page-money__ledger-title">Лента операций</h2>
                <UiButton variant="ghost" @click="ui.openMoney()">Добавить запись</UiButton>
            </header>
            <ul class="stagger">
                <li v-for="row in rows" :key="row.id" class="page-money__op">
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
            <p v-if="!rows.length" class="page-money__empty">За выбранный период операций нет.</p>
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/money' as *;
</style>