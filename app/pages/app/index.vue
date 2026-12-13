<script setup lang="ts">
import {formatDay, formatMoney, todayLabel} from '~/utils/format'

const store = useWorkspaceStore()
const ui = useUiStore()

const focusJobs = computed(() =>
    store.jobs
        .filter(j => j.status === 'in_progress' || j.status === 'waiting' || j.status === 'new')
        .slice(0, 4),
)

const recentMoney = computed(() => store.money.slice(0, 4))
</script>

<template>
    <div class="page-today">
        <div class="page-today__actions">
            <UiButton variant="quiet" @click="ui.openJob()">Новый заказ</UiButton>
            <UiButton variant="ghost" @click="ui.openClient()">Клиент</UiButton>
            <UiButton variant="ghost" @click="ui.openMoney()">Деньги</UiButton>
            <UiButton variant="ghost" @click="$router.push('/app/estimate')">Смета</UiButton>
        </div>

        <section class="page-today__pulse">
            <p class="page-today__pulse-date">{{ todayLabel() }}</p>
            <div class="page-today__pulse-grid stagger">
                <div class="page-today__pulse-cell">
                    <p class="page-today__pulse-cell-label">Открытые заказы</p>
                    <p class="page-today__pulse-cell-value">{{ store.openJobsCount }}</p>
                </div>
                <div class="page-today__pulse-cell">
                    <p class="page-today__pulse-cell-label">Пришло за период</p>
                    <p class="page-today__pulse-cell-value">{{ formatMoney(store.monthIncome) }}</p>
                </div>
                <div class="page-today__pulse-cell">
                    <p class="page-today__pulse-cell-label">Ушло</p>
                    <p class="page-today__pulse-cell-value">{{ formatMoney(store.monthExpense) }}</p>
                </div>
                <div class="page-today__pulse-cell page-today__pulse-cell_accent">
                    <p class="page-today__pulse-cell-label">Остаток</p>
                    <p class="page-today__pulse-cell-value">{{ formatMoney(store.monthBalance) }}</p>
                </div>
            </div>
        </section>

        <div class="page-today__split">
            <section class="page-today__panel">
                <div class="page-today__panel-head">
                    <h2 class="page-today__panel-title">В фокусе</h2>
                    <NuxtLink to="/app/orders" class="page-today__panel-link">Все заказы</NuxtLink>
                </div>
                <ul class="page-today__list stagger">
                    <li v-for="job in focusJobs" :key="job.id">
                        <NuxtLink :to="`/app/orders/${job.id}`" class="page-today__row">
                            <div>
                                <p class="page-today__row-title">{{ job.title }}</p>
                                <p class="page-today__row-meta">{{ job.clientName }} · до {{ formatDay(job.due) }}</p>
                            </div>
                            <p class="page-today__row-amount">{{ formatMoney(job.amount) }}</p>
                        </NuxtLink>
                    </li>
                </ul>
            </section>

            <section class="page-today__panel">
                <div class="page-today__panel-head">
                    <h2 class="page-today__panel-title">Движение</h2>
                    <NuxtLink to="/app/money" class="page-today__panel-link">Деньги</NuxtLink>
                </div>
                <ul class="page-today__list stagger">
                    <li v-for="row in recentMoney" :key="row.id" class="page-today__row">
                        <div>
                            <p class="page-today__row-label">{{ row.label }}</p>
                            <p class="page-today__row-meta">{{ formatDay(row.at) }}</p>
                        </div>
                        <p
                            class="page-today__row-amount"
                            :class="row.kind === 'in' ? 'page-today__row-amount_in' : 'page-today__row-amount_out'"
                        >
                            {{ row.kind === 'in' ? '+' : '−' }}{{ formatMoney(row.amount) }}
                        </p>
                    </li>
                </ul>
            </section>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/today' as *;
</style>
