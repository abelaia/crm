<script setup lang="ts">
import {isOverdue} from '~/utils/dates'
import {JOB_STATUSES, type JobStatus} from '@/constants/jobs'
import type {Job} from '~/stores/workspace'

const store = useWorkspaceStore()
const toast = useToastStore()
const lateOnly = ref(false)
const query = ref('')
const dragJobId = ref<string | null>(null)

const filteredBoard = computed(() => {
    const q = query.value.trim().toLowerCase()
    const map: Record<JobStatus, Job[]> = {
        new: [],
        in_progress: [],
        waiting: [],
        done: [],
    }
    for (const job of store.jobs) {
        if (lateOnly.value && !isOverdue(job.due, job.status === 'done')) continue
        if (q) {
            const hit = job.title.toLowerCase().includes(q)
                || job.clientName.toLowerCase().includes(q)
                || job.materials.toLowerCase().includes(q)
            if (!hit) continue
        }
        map[job.status].push(job)
    }
    for (const status of Object.keys(map) as JobStatus[]) {
        map[status].sort((a, b) => a.due.localeCompare(b.due))
    }
    return map
})

function onDragOver(event: DragEvent) {
    event.preventDefault()
}

function onDrop(status: JobStatus, event: DragEvent) {
    event.preventDefault()
    const id = event.dataTransfer?.getData('text/plain') || dragJobId.value
    if (!id) return
    store.moveJob(id, status)
    toast.push('Заказ перенесён на доске', 'neutral')
    dragJobId.value = null
}
</script>

<template>
    <div class="page-orders">
        <div class="page-orders__toolbar">
            <label class="page-orders__search">
                <span class="sr-only">Фильтр заказов</span>
                <input
                    v-model="query"
                    type="search"
                    placeholder="Найти на доске…"
                    autocomplete="off"
                >
            </label>
            <button class="late-filter" :aria-pressed="lateOnly" @click="lateOnly = !lateOnly">
                <Glyph name="date" /> Просрочено · {{ store.overdueJobs.length }}
            </button>
        </div>
        <p class="page-orders__hint">Перетащите карточку в другую колонку или смените статус внизу карточки.</p>
        <div class="page-orders__board">
            <section
                v-for="column in JOB_STATUSES"
                :key="column.value"
                class="page-orders__column"
                @dragover="onDragOver"
                @drop="onDrop(column.value, $event)"
            >
                <header class="page-orders__column-head">
                    <div>
                        <h2 class="page-orders__column-title">{{ column.label }}</h2>
                        <p class="page-orders__column-hint">{{ column.hint }}</p>
                    </div>
                    <span class="page-orders__column-count">
                        {{ filteredBoard[column.value].length }}
                    </span>
                </header>
                <div class="page-orders__column-list stagger">
                    <JobSlip
                        v-for="job in filteredBoard[column.value]"
                        :key="job.id"
                        :job="job"
                    />
                    <p
                        v-if="!filteredBoard[column.value].length"
                        class="page-orders__empty"
                    >
                        {{ query || lateOnly ? 'Нет совпадений' : 'Сюда попадут заказы. Новый заказ — кнопка сверху.' }}
                    </p>
                </div>
            </section>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/orders' as *;
</style>