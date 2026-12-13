<script setup lang="ts">
import {JOB_STATUSES, type JobStatus} from '@/constants/jobs'

const store = useWorkspaceStore()

function onMove(id: string, status: JobStatus) {
    store.moveJob(id, status)
}
</script>

<template>
    <div class="page-orders">
        <section
            v-for="column in JOB_STATUSES"
            :key="column.value"
            class="page-orders__column"
        >
            <header class="page-orders__column-head">
                <div>
                    <h2 class="page-orders__column-title">{{ column.label }}</h2>
                    <p class="page-orders__column-hint">{{ column.hint }}</p>
                </div>
                <span class="page-orders__column-count">
                    {{ store.jobsByStatus[column.value].length }}
                </span>
            </header>
            <div class="page-orders__column-list stagger">
                <JobSlip
                    v-for="job in store.jobsByStatus[column.value]"
                    :key="job.id"
                    :job="job"
                    @move="onMove(job.id, $event)"
                />
                <p
                    v-if="!store.jobsByStatus[column.value].length"
                    class="page-orders__empty"
                >
                    Пусто
                </p>
            </div>
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/orders' as *;
</style>
