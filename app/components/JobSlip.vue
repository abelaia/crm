<script setup lang="ts">
import {JOB_STATUSES, type JobStatus} from '@/constants/jobs'
import type {Job} from '~/stores/workspace'
import {isDueSoon, isOverdue} from '@/utils/dates'
import {formatDay, formatMoney} from '~/utils/format'

const props = defineProps<{
    job: Job
}>()

const emit = defineEmits<{
    moved: []
}>()

const store = useWorkspaceStore()
const toast = useToastStore()
const paid = computed(() => store.paidForJob(props.job.id))
const debt = computed(() => store.jobDebt(props.job.id))
const overdue = computed(() => isOverdue(props.job.due, props.job.status === 'done'))
const dueSoon = computed(() => isDueSoon(props.job.due, props.job.status === 'done'))
const payRatio = computed(() => {
    if (!props.job.amount) return 0
    return Math.min(1, paid.value / props.job.amount)
})

function onMove(event: Event) {
    store.moveJob(props.job.id, (event.target as HTMLSelectElement).value as JobStatus)
    toast.push('Статус обновлён', 'neutral')
    emit('moved')
}

function onDragStart(event: DragEvent) {
    event.dataTransfer?.setData('text/plain', props.job.id)
    event.dataTransfer?.setDragImage?.(event.target as Element, 20, 20)
}
</script>

<template>
    <article
        class="job-slip"
        :class="{
            'job-slip_overdue': overdue,
            'job-slip_due-soon': dueSoon && !overdue,
        }"
        draggable="true"
        @dragstart="onDragStart"
    >
        <NuxtLink :to="`/app/orders/${job.id}`" class="job-slip__link">
            <div class="job-slip__top">
                <h3 class="job-slip__title">{{ job.title }}</h3>
                <p class="job-slip__amount">{{ formatMoney(job.amount) }}</p>
            </div>
            <p class="job-slip__client">{{ job.clientName }}</p>
            <p v-if="job.materials" class="job-slip__note">{{ job.materials }}</p>
            <div v-if="job.amount > 0" class="job-slip__progress" aria-hidden="true">
                <span class="job-slip__progress-fill" :style="{width: `${payRatio * 100}%`}" />
            </div>
            <p v-if="debt > 0" class="job-slip__note">
                <template v-if="paid > 0">
                    Оплачено {{ formatMoney(paid) }}, остаток {{ formatMoney(debt) }}
                </template>
                <template v-else>
                    К оплате {{ formatMoney(debt) }}
                </template>
            </p>
        </NuxtLink>
        <div class="job-slip__foot" @click.stop @mousedown.stop>
            <time
                class="job-slip__due"
                :class="{'job-slip__due_warn': overdue}"
                :datetime="job.due"
            >
                до {{ formatDay(job.due) }}
            </time>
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