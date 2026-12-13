<script setup lang="ts">
import {JOB_STATUS_LABELS} from '@/constants/jobs'
import {formatDay} from '~/utils/format'

definePageMeta({layout: 'floor'})

const store = useWorkspaceStore()
const queue = computed(() => store.jobs.filter(job => job.status !== 'done').slice(0, 12))
</script>

<template>
    <main class="floor">
        <h1>Очередь цеха</h1>
        <p>Имена и телефоны скрыты. На телевизоре виден только заказ и срок.</p>
        <ul>
            <li v-for="job in queue" :key="job.id">
                <strong>{{ job.title }}</strong>
                <span>{{ JOB_STATUS_LABELS[job.status] }}</span>
                <span>до {{ formatDay(job.due) }}</span>
            </li>
        </ul>
        <NuxtLink to="/app">Вернуться в кабинет</NuxtLink>
    </main>
</template>

<style scoped>
.floor { min-height: 100dvh; padding: 3vw; background: #101113; color: #f7f8f9; font-size: clamp(1.2rem, 3vw, 2.2rem); }
ul { display: grid; gap: 1rem; list-style: none; padding: 0; }
li { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 1rem; padding: 1rem; background: #1a1c20; border-radius: 16px; }
</style>
