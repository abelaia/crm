<script setup lang="ts">
import {formatDay, formatMoney} from '~/utils/format'

const store = useWorkspaceStore()
const ui = useUiStore()
</script>

<template>
    <div class="page-money">
        <section class="page-money__summary stagger">
            <div class="page-money__summary-cell">
                <p class="page-money__summary-label">Пришло</p>
                <p class="page-money__summary-value page-money__summary-value_in">
                    {{ formatMoney(store.monthIncome) }}
                </p>
            </div>
            <div class="page-money__summary-cell">
                <p class="page-money__summary-label">Ушло</p>
                <p class="page-money__summary-value page-money__summary-value_out">
                    {{ formatMoney(store.monthExpense) }}
                </p>
            </div>
            <div class="page-money__summary-cell page-money__summary-cell_lead">
                <p class="page-money__summary-label">Остаток</p>
                <p class="page-money__summary-value">
                    {{ formatMoney(store.monthBalance) }}
                </p>
            </div>
        </section>

        <section class="page-money__ledger">
            <header class="page-money__ledger-head">
                <h2 class="page-money__ledger-title">Лента операций</h2>
                <UiButton variant="ghost" @click="ui.openMoney()">Добавить запись</UiButton>
            </header>
            <ul class="stagger">
                <li v-for="row in store.money" :key="row.id" class="page-money__op">
                    <span
                        class="page-money__op-mark"
                        :class="row.kind === 'in' ? 'page-money__op-mark_in' : 'page-money__op-mark_out'"
                        aria-hidden="true"
                    />
                    <button type="button" class="page-money__op-body" @click="ui.openMoney(row)">
                        <p class="page-money__op-label">{{ row.label }}</p>
                        <p class="page-money__op-meta">{{ formatDay(row.at) }}</p>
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
                        aria-label="Удалить"
                        @click="store.removeMoney(row.id)"
                    >
                        Удалить
                    </button>
                </li>
            </ul>
            <p v-if="!store.money.length" class="page-money__empty">Пока нет операций.</p>
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/money' as *;
</style>
