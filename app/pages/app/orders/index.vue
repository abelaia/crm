<script setup lang="ts">
import {JOB_STATUSES} from '@/constants/jobs'

const store = useWorkspaceStore()
const ui = useUiStore()
</script>

<template>
    <div class="page-orders">
        <div class="page-orders__toolbar">
            <UiButton variant="quiet" @click="ui.openJob()">Новый заказ</UiButton>
        </div>
        <div class="page-orders__board">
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
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/orders' as *;
</style>
