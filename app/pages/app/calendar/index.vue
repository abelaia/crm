<script setup lang="ts">
import {todayIso} from '@/utils/id'
import {earliestJointStart, slotFromHours} from '@/utils/booking'
import {formatDay} from '~/utils/format'

const schedule = useScheduleStore()
const store = useWorkspaceStore()
const day = ref(todayIso())
const title = ref('')
const jobId = ref('')
const hour = ref(10)
const duration = ref(2)
const resourceId = ref('bay-1')
const error = ref('')

const dayRows = computed(() => schedule.forDay(day.value).sort((a, b) => a.startsAt - b.startsAt))
const suggestion = computed(() => {
    const masterFree = new Date(`${day.value}T13:00:00`).getTime()
    const bayFree = new Date(`${day.value}T14:00:00`).getTime()
    return new Date(earliestJointStart(masterFree, bayFree)).toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'})
})

function add() {
    error.value = ''
    const slot = slotFromHours(day.value, hour.value, duration.value)
    const saved = schedule.saveBooking({
        title: title.value || store.getJob(jobId.value)?.title || 'Запись',
        jobId: jobId.value || undefined,
        resourceKind: 'bay',
        resourceId: resourceId.value,
        ...slot,
    })
    if (!saved.ok) {
        error.value = 'Это место уже занято на выбранное время'
        return
    }
    title.value = ''
}

function clock(ts: number) {
    return new Date(ts).toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'})
}
</script>

<template>
    <div class="page-clients">
        <p class="page-clients__empty">Для услуги 2 часа нужны мастер и бокс. Если мастер свободен с 13:00, а бокс с 14:00 — предложить {{ suggestion }}.</p>
        <div class="page-clients__toolbar">
            <input v-model="day" class="ui-field__control" type="date">
        </div>
        <form class="page-clients__sheet" style="padding: 1rem; display: grid; gap: 0.6rem" @submit.prevent="add">
            <p v-if="error">{{ error }}</p>
            <input v-model="title" class="ui-field__control" placeholder="Что записываем">
            <select v-model="jobId" class="ui-field__control">
                <option value="">Без заказа</option>
                <option v-for="job in store.jobs" :key="job.id" :value="job.id">{{ job.title }}</option>
            </select>
            <select v-model="resourceId" class="ui-field__control">
                <option value="bay-1">Бокс 1</option>
                <option value="bay-2">Бокс 2</option>
                <option value="master-1">Мастер</option>
            </select>
            <input v-model.number="hour" class="ui-field__control" type="number" min="8" max="20">
            <input v-model.number="duration" class="ui-field__control" type="number" min="1" max="8">
            <UiButton type="submit">Записать</UiButton>
        </form>
        <ul class="page-clients__list">
            <li v-for="row in dayRows" :key="row.id" class="page-clients__row">
                <span>{{ clock(row.startsAt) }}–{{ clock(row.endsAt) }} · {{ row.title }}</span>
                <button type="button" class="page-detail__back" @click="schedule.removeBooking(row.id)">Снять</button>
            </li>
        </ul>
        <p v-if="!dayRows.length" class="page-clients__empty">На {{ formatDay(day) }} записей нет.</p>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/clients' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
