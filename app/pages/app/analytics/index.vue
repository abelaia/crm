<script setup lang="ts">
import {formatMoney} from '~/utils/format'
import {jobEconomics, emptyCosts} from '@/utils/profit'

const store = useWorkspaceStore()
const ops = useOpsStore()
const leads = computed(() => ops.state.leads)
const conversion = computed(() => {
    if (!leads.value.length) return 0
    return Math.round(100 * leads.value.filter(item => item.status === 'order').length / leads.value.length)
})
const doneProfit = computed(() => store.jobs.filter(job => job.status === 'done').reduce((sum, job) => {
    return sum + jobEconomics(job.amount, store.paidForJob(job.id), job.costs || emptyCosts()).profit
}, 0))
</script>

<template>
    <div class="page-money">
        <section class="page-money__summary">
            <div class="page-money__summary-cell">
                <p class="page-money__summary-label">Касса за период</p>
                <p class="page-money__summary-value">{{ formatMoney(store.periodBalance) }}</p>
            </div>
            <div class="page-money__summary-cell">
                <p class="page-money__summary-label">Прибыль готовых</p>
                <p class="page-money__summary-value">{{ formatMoney(doneProfit) }}</p>
            </div>
            <div class="page-money__summary-cell">
                <p class="page-money__summary-label">Конверсия обращений</p>
                <p class="page-money__summary-value">{{ conversion }}%</p>
            </div>
        </section>
        <p class="page-money__note">Касса и прибыль готовых работ считаются отдельно. Закупка и списание одного рулона не вычитаются дважды.</p>
        <ul>
            <li v-for="account in ops.balances()" :key="account.id">{{ account.title }}: {{ formatMoney(account.balance) }}</li>
        </ul>
        <NuxtLink v-for="lead in leads" :key="lead.id" to="/app/leads">{{ lead.name }} · {{ lead.status }}</NuxtLink>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/money' as *;
</style>
