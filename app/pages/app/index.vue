<script setup lang="ts">
import {formatDay, formatMoney, todayLabel} from '~/utils/format'

const store = useWorkspaceStore()
const settings = useSettingsStore()
const ui = useUiStore()

const focusJobs = computed(() => store.priorityJobs.slice(0, 5))
const recentMoney = computed(() => store.money.slice(0, 5))

const periodLabel = computed(() => {
    if (settings.moneyPeriod === 'week') return 'за 7 дней'
    if (settings.moneyPeriod === 'all') return 'за всё время'
    return 'за месяц'
})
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
                    <p class="page-today__pulse-cell-label">Просрочено</p>
                    <p class="page-today__pulse-cell-value page-today__pulse-cell-value_warn">
                        {{ store.overdueJobs.length }}
                    </p>
                </div>
                <div class="page-today__pulse-cell">
                    <p class="page-today__pulse-cell-label">К получению</p>
                    <p class="page-today__pulse-cell-value">{{ formatMoney(store.totalReceivable) }}</p>
                </div>
                <div class="page-today__pulse-cell page-today__pulse-cell_accent">
                    <p class="page-today__pulse-cell-label">Остаток · {{ periodLabel }}</p>
                    <p class="page-today__pulse-cell-value">{{ formatMoney(store.periodBalance) }}</p>
                </div>
            </div>
            <p class="page-today__pulse-foot">
                Пришло {{ formatMoney(store.periodIncome) }} · ушло {{ formatMoney(store.periodExpense) }}
            </p>
        </section>

        <section v-if="store.overdueJobs.length" class="page-today__alert">
            <div class="page-today__panel-head">
                <h2 class="page-today__panel-title">Просрочено</h2>
                <NuxtLink to="/app/orders" class="page-today__panel-link">На доску</NuxtLink>
            </div>
            <ul class="page-today__list">
                <li v-for="job in store.overdueJobs.slice(0, 4)" :key="job.id">
                    <NuxtLink :to="`/app/orders/${job.id}`" class="page-today__row page-today__row_alert">
                        <div>
                            <p class="page-today__row-title">{{ job.title }}</p>
                            <p class="page-today__row-meta">{{ job.clientName }} · было до {{ formatDay(job.due) }}</p>
                        </div>
                        <p class="page-today__row-amount">{{ formatMoney(store.jobDebt(job.id)) }}</p>
                    </NuxtLink>
                </li>
            </ul>
        </section>

        <div class="page-today__split">
            <section class="page-today__panel">
                <div class="page-today__panel-head">
                    <h2 class="page-today__panel-title">В фокусе</h2>
                    <NuxtLink to="/app/orders" class="page-today__panel-link">Все заказы</NuxtLink>
                </div>
                <ul v-if="focusJobs.length" class="page-today__list stagger">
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
                <p v-else class="page-today__empty">Открытых заказов нет — можно заняться сметой или базой клиентов.</p>
            </section>

            <section class="page-today__panel">
                <div class="page-today__panel-head">
                    <h2 class="page-today__panel-title">Движение</h2>
                    <NuxtLink to="/app/money" class="page-today__panel-link">Деньги</NuxtLink>
                </div>
                <ul v-if="recentMoney.length" class="page-today__list stagger">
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
                <p v-else class="page-today__empty">Операций пока нет.</p>
            </section>
        </div>

        <section class="page-today__panel">
            <div class="page-today__panel-head">
                <h2 class="page-today__panel-title">Материалы и идеи</h2>
                <NuxtLink to="/app/settings" class="page-today__panel-link">Изменить список</NuxtLink>
            </div>
            <p class="page-today__empty" style="padding-top: 0; padding-bottom: 0.75rem">
                Быстрые вкладки: заказать расходники или подсмотреть референс. Пока общие сайты — свои поставщики добавляются в настройках.
            </p>
            <ResourceLinks />
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/today' as *;
</style>