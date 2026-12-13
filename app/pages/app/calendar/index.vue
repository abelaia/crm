<script setup lang="ts">
import {todayIso, shiftIso} from '@/utils/id'
import {earliestJointStart, slotFromHours} from '@/utils/booking'
import {formatDay} from '~/utils/format'

const schedule = useScheduleStore()
const store = useWorkspaceStore()
const view = ref<'day' | 'week' | 'month'>('day')
const day = ref(todayIso())
const title = ref('')
const jobId = ref('')
const hour = ref(10)
const duration = ref(2)
const resourceKind = ref<'bay' | 'master' | 'car'>('bay')
const resourceId = ref('bay-1')
const error = ref('')
const pair = ref(true)

const suggestion = computed(() => {
    const joint = earliestJointStart(
        new Date(`${day.value}T13:00:00`).getTime(),
        new Date(`${day.value}T14:00:00`).getTime(),
    )
    return new Date(joint).toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'})
})

const weekDays = computed(() => Array.from({length: 7}, (_, i) => shiftIso(i, new Date(`${day.value}T12:00:00`))))
const monthDays = computed(() => {
    const date = new Date(`${day.value}T12:00:00`)
    const count = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
    return Array.from({length: count}, (_, i) => {
        const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`
        return iso
    })
})

const visible = computed(() => {
    if (view.value === 'week') return schedule.forRange(weekDays.value[0], 7)
    if (view.value === 'month') return schedule.forRange(monthDays.value[0], monthDays.value.length)
    return schedule.forDay(day.value)
})

function add() {
    error.value = ''
    const slot = slotFromHours(day.value, hour.value, duration.value)
    const resources = pair.value
        ? [
            {resourceKind: 'master' as const, resourceId: 'master-1'},
            {resourceKind: 'bay' as const, resourceId: 'bay-1'},
        ]
        : [{resourceKind: resourceKind.value, resourceId: resourceId.value}]
    for (const resource of resources) {
        const saved = schedule.saveBooking({
            title: title.value || store.getJob(jobId.value)?.title || 'Запись',
            jobId: jobId.value || undefined,
            ...resource,
            ...slot,
        })
        if (!saved.ok) {
            error.value = 'Конфликт: это место уже занято. Связь с заказом не теряется — выберите другое окно.'
            return
        }
    }
    title.value = ''
}

function clock(ts: number) {
    return new Date(ts).toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'})
}

function shift(hours: number, rowId: string) {
    const row = schedule.bookings.find(item => item.id === rowId)
    if (!row) return
    const saved = schedule.saveBooking({
        ...row,
        startsAt: row.startsAt + hours * 3600000,
        endsAt: row.endsAt + hours * 3600000,
    })
    if (!saved.ok) error.value = 'Перенос на занятое окно не прошёл'
}

function onKey(event: KeyboardEvent, id: string) {
    if (event.key === 'ArrowRight') shift(1, id)
    if (event.key === 'ArrowLeft') shift(-1, id)
}
</script>

<template>
    <div class="page-clients">
        <p class="page-clients__empty">
            Услуга 2 ч: мастер свободен с 13:00, бокс с 14:00 → {{ suggestion }}. Мастер, бокс и машина бронируются отдельно.
            <NuxtLink to="/book">Онлайн-запись</NuxtLink>
        </p>
        <div class="page-clients__toolbar">
            <button type="button" @click="view = 'day'">День</button>
            <button type="button" @click="view = 'week'">Неделя</button>
            <button type="button" @click="view = 'month'">Месяц</button>
            <input v-model="day" class="ui-field__control" type="date">
        </div>
        <form class="page-clients__sheet" style="padding: 1rem; display: grid; gap: 0.5rem" @submit.prevent="add">
            <p v-if="error">{{ error }}</p>
            <input v-model="title" class="ui-field__control" placeholder="Что записываем">
            <select v-model="jobId" class="ui-field__control">
                <option value="">Связать с заказом</option>
                <option v-for="job in store.jobs" :key="job.id" :value="job.id">{{ job.title }}</option>
            </select>
            <label><input v-model="pair" type="checkbox"> Мастер + бокс вместе</label>
            <input v-model.number="hour" class="ui-field__control" type="number" min="8" max="20">
            <UiButton type="submit">Записать</UiButton>
        </form>
        <p v-if="view !== 'day'">{{ view === 'week' ? weekDays.join(' · ') : `${monthDays[0]} — ${monthDays.at(-1)}` }}</p>
        <ul class="page-clients__list">
            <li
                v-for="row in visible.sort((a, b) => a.startsAt - b.startsAt)"
                :key="row.id"
                class="page-clients__row"
                tabindex="0"
                draggable="true"
                @keydown="onKey($event, row.id)"
                @dragend="shift(1, row.id)"
            >
                <span>{{ clock(row.startsAt) }}–{{ clock(row.endsAt) }} · {{ row.resourceKind }} · {{ row.title }} · {{ row.status }}</span>
                <span>
                    <button type="button" @click="schedule.confirmBooking(row.id)">Ок</button>
                    <button type="button" @click="shift(1, row.id)">+1ч</button>
                    <button type="button" @click="schedule.removeBooking(row.id)">Снять</button>
                    <NuxtLink v-if="row.jobId" :to="`/app/orders/${row.jobId}`">заказ</NuxtLink>
                </span>
            </li>
        </ul>
        <p v-if="!visible.length" class="page-clients__empty">На {{ formatDay(day) }} пусто.</p>
        <p v-for="row in schedule.bookings.filter(item => item.status === 'pending')" :key="row.id + 'p'">
            Заявка с сайта: {{ row.title }} <button type="button" @click="schedule.confirmBooking(row.id)">Подтвердить</button>
        </p>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/clients' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
