<script setup lang="ts">
import {JOB_STATUS_LABELS} from '@/constants/jobs'
import {formatDay, formatMoney} from '~/utils/format'

const ui = useUiStore()
const store = useWorkspaceStore()
const job = computed(() => ui.peekJobId ? store.getJob(ui.peekJobId) : null)
</script>

<template>
    <aside v-if="job" class="job-peek" role="complementary" aria-label="Предпросмотр заказа">
        <header>
            <h2>{{ job.title }}</h2>
            <button type="button" @click="ui.peekJobId = null">Закрыть</button>
        </header>
        <p>{{ job.clientName }}</p>
        <p>{{ JOB_STATUS_LABELS[job.status] }} · до {{ formatDay(job.due) }}</p>
        <p>{{ formatMoney(job.amount) }} · долг {{ formatMoney(store.jobDebt(job.id)) }}</p>
        <div class="page-detail__actions">
            <NuxtLink :to="`/app/orders/${job.id}`" @click="ui.peekJobId = null">Открыть</NuxtLink>
            <UiButton variant="quiet" @click="ui.openMoney(null, job.id)">Оплата</UiButton>
            <UiButton variant="ghost" @click="ui.openJob(job)">Править</UiButton>
        </div>
    </aside>
</template>

<style lang="scss">
.job-peek {
    position: fixed;
    top: 0;
    right: 0;
    z-index: 40;
    width: min(22rem, 100vw);
    height: 100dvh;
    padding: 1.25rem;
    background: var(--color-sheet);
    border-left: 1px solid var(--color-line);
    box-shadow: -12px 0 40px #0006;
    header { display: flex; justify-content: space-between; gap: 1rem; }
}
</style>
