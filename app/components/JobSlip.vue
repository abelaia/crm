<script setup lang="ts">
import {JOB_STATUSES, type JobStatus} from '@/constants/jobs'
import type {Job} from '~/stores/workspace'
import {formatDay, formatMoney} from '~/utils/format'

const props = defineProps<{
    job: Job
}>()

const store = useWorkspaceStore()
const paid = computed(() => store.paidForJob(props.job.id))
const debt = computed(() => Math.max(0, props.job.amount - paid.value))

function onMove(event: Event) {
    store.moveJob(props.job.id, (event.target as HTMLSelectElement).value as JobStatus)
}
</script>

<template>
    <article class="job-slip">
        <NuxtLink :to="`/app/orders/${job.id}`" class="job-slip__link">
            <div class="job-slip__top">
                <h3 class="job-slip__title">{{ job.title }}</h3>
                <p class="job-slip__amount">{{ formatMoney(job.amount) }}</p>
            </div>
            <p class="job-slip__client">{{ job.clientName }}</p>
            <p v-if="job.materials" class="job-slip__note">{{ job.materials }}</p>
            <p v-if="debt > 0 && paid > 0" class="job-slip__note">
                Оплачено {{ formatMoney(paid) }}, остаток {{ formatMoney(debt) }}
            </p>
        </NuxtLink>
        <div class="job-slip__foot">
            <time class="job-slip__due" :datetime="job.due">до {{ formatDay(job.due) }}</time>
            <label>
                <span class="sr-only">Статус</span>
                <select
                    class="job-slip__select"
                    :value="job.status"
                    @change="onMove"
                >
                    <option
                        v-for="status in JOB_STATUSES"
                        :key="status.value"
                        :value="status.value"
                    >
                        {{ status.label }}
                    </option>
                </select>
            </label>
        </div>
    </article>
</template>

<style lang="scss">
@use '@/assets/styles/components/job-slip' as *;
</style>
