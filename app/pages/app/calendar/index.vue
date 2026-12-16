<script setup lang="ts">
import {WORKSHOP_BAYS, WORKSHOP_MASTERS, resourceLabel} from '@/constants/resources'
import {todayIso, shiftIso} from '@/utils/id'
import {slotFromHours} from '@/utils/booking'
import {formatDay} from '~/utils/format'
import {parseIsoDate} from '@/utils/sanitize'

const schedule = useScheduleStore()
const store = useWorkspaceStore()
const view = ref<'day' | 'week' | 'month'>('day')
const day = ref(parseIsoDate(useRoute().query.day) || todayIso())
const title = ref('')
const jobId = ref('')
const hour = ref(10)
const duration = ref(2)
const masterId = ref<string>(WORKSHOP_MASTERS[0].id)
const bayId = ref<string>(WORKSHOP_BAYS[0].id)
const bookBoth = ref(true)
const error = ref('')
const selectedId = ref('')

const hours = Array.from({length: 13}, (_, i) => i + 8)
const weekLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const weekDays = computed(() => {
    const base = new Date(`${day.value}T12:00:00`)
    const mondayOffset = (base.getDay() + 6) % 7
    const monday = new Date(base)
    monday.setDate(base.getDate() - mondayOffset)
    return Array.from({length: 7}, (_, i) => shiftIso(i, monday))
})

const monthCells = computed(() => {
    const date = new Date(`${day.value}T12:00:00`)
    const year = date.getFullYear()
    const month = date.getMonth()
    const first = new Date(year, month, 1)
    const startPad = (first.getDay() + 6) % 7
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells: {iso: string; inMonth: boolean}[] = []
    for (let i = 0; i < startPad; i++) {
        const d = new Date(year, month, 1 - (startPad - i))
        cells.push({iso: toIso(d), inMonth: false})
    }
    for (let d = 1; d <= daysInMonth; d++) {
        cells.push({iso: toIso(new Date(year, month, d)), inMonth: true})
    }
    while (cells.length % 7 !== 0) {
        const last = new Date(cells[cells.length - 1].iso + 'T12:00:00')
        last.setDate(last.getDate() + 1)
        cells.push({iso: toIso(last), inMonth: false})
    }
    return cells
})

const dayBookings = computed(() =>
    schedule.forDay(day.value).slice().sort((a, b) => a.startsAt - b.startsAt),
)

const pending = computed(() => schedule.bookings.filter((item) => item.status === 'pending'))

const monthTitle = computed(() =>
    new Date(`${day.value}T12:00:00`).toLocaleDateString('ru-RU', {month: 'long', year: 'numeric'}),
)

function toIso(date: Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function clock(ts: number) {
    return new Date(ts).toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'})
}

function bookingsForHour(h: number) {
    return dayBookings.value.filter((row) => new Date(row.startsAt).getHours() === h)
}

function bookingsForIso(iso: string) {
    return schedule.forDay(iso).slice().sort((a, b) => a.startsAt - b.startsAt)
}

function pickHour(h: number) {
    hour.value = h
}

function selectDay(iso: string) {
    day.value = iso
    view.value = 'day'
}

function nudge(days: number) {
    day.value = shiftIso(days, new Date(`${day.value}T12:00:00`))
}

function add() {
    error.value = ''
    const slot = slotFromHours(day.value, hour.value, duration.value)
    const resources = bookBoth.value
        ? [
            {resourceKind: 'master' as const, resourceId: masterId.value},
            {resourceKind: 'bay' as const, resourceId: bayId.value},
        ]
        : [{resourceKind: 'bay' as const, resourceId: bayId.value}]
    for (const resource of resources) {
        const saved = schedule.saveBooking({
            title: title.value || store.getJob(jobId.value)?.title || 'Запись',
            jobId: jobId.value || undefined,
            ...resource,
            ...slot,
        })
        if (!saved.ok) {
            const who = resourceLabel(resource.resourceKind, resource.resourceId)
            error.value = `${who} уже занят(а) в это время. Выберите другой час или другого мастера/пост.`
            return
        }
    }
    title.value = ''
}

function shiftHours(delta: number, rowId: string) {
    const row = schedule.bookings.find((item) => item.id === rowId)
    if (!row) return
    const saved = schedule.saveBooking({
        ...row,
        startsAt: row.startsAt + delta * 3600000,
        endsAt: row.endsAt + delta * 3600000,
    })
    if (!saved.ok) error.value = 'Перенос на занятое окно не прошёл'
}

function onKey(event: KeyboardEvent, id: string) {
    if (event.key === 'ArrowRight') shiftHours(1, id)
    if (event.key === 'ArrowLeft') shiftHours(-1, id)
}
</script>

<template>
    <div class="page-calendar">
        <div class="page-calendar__head">
            <div>
                <h1 class="page-calendar__title">
                    {{ view === 'month' ? monthTitle : formatDay(day) }}
                </h1>
                <p class="page-calendar__hint">
                    Расписание постов и мастеров. Клиентская запись:
                    <NuxtLink to="/book">/book</NuxtLink>
                </p>
            </div>
            <div class="page-calendar__nav">
                <button
                    type="button"
                    class="page-calendar__tab"
                    aria-label="Предыдущий период"
                    @click="nudge(view === 'month' ? -30 : view === 'week' ? -7 : -1)"
                >
                    <Glyph name="back" />
                </button>
                <button
                    type="button"
                    class="page-calendar__tab"
                    @click="day = todayIso()"
                >
                    Сегодня
                </button>
                <button
                    type="button"
                    class="page-calendar__tab"
                    aria-label="Следующий период"
                    @click="nudge(view === 'month' ? 30 : view === 'week' ? 7 : 1)"
                >
                    <Glyph name="next" />
                </button>
                <input
                    v-model="day"
                    class="ui-field__control"
                    type="date"
                >
                <div
                    class="page-calendar__tabs"
                    role="tablist"
                >
                    <button
                        type="button"
                        class="page-calendar__tab"
                        :aria-pressed="view === 'day'"
                        @click="view = 'day'"
                    >
                        День
                    </button>
                    <button
                        type="button"
                        class="page-calendar__tab"
                        :aria-pressed="view === 'week'"
                        @click="view = 'week'"
                    >
                        Неделя
                    </button>
                    <button
                        type="button"
                        class="page-calendar__tab"
                        :aria-pressed="view === 'month'"
                        @click="view = 'month'"
                    >
                        Месяц
                    </button>
                </div>
            </div>
        </div>

        <div class="page-calendar__layout">
            <div class="page-calendar__board">
                <div
                    v-if="view === 'day'"
                    class="page-calendar__day-grid"
                >
                    <template
                        v-for="h in hours"
                        :key="h"
                    >
                        <div class="page-calendar__hour">
                            {{ String(h).padStart(2, '0') }}:00
                        </div>
                        <div
                            class="page-calendar__slot"
                            @click="pickHour(h)"
                        >
                            <button
                                v-for="row in bookingsForHour(h)"
                                :key="row.id"
                                type="button"
                                class="page-calendar__event"
                                :data-kind="row.resourceKind"
                                :data-pending="row.status === 'pending'"
                                tabindex="0"
                                @click.stop="selectedId = row.id"
                                @keydown="onKey($event, row.id)"
                            >
                                <span class="page-calendar__event-time">
                                    {{ clock(row.startsAt) }}–{{ clock(row.endsAt) }} · {{ resourceLabel(row.resourceKind, row.resourceId) }}
                                </span>
                                <span class="page-calendar__event-title">{{ row.title }}</span>
                            </button>
                        </div>
                    </template>
                    <p
                        v-if="!dayBookings.length"
                        class="page-calendar__empty"
                    >
                        На этот день записей нет — кликните час слева в форме или на сетке.
                    </p>
                </div>

                <div
                    v-else-if="view === 'week'"
                    class="page-calendar__week"
                >
                    <div
                        v-for="(iso, index) in weekDays"
                        :key="iso"
                        class="page-calendar__week-col"
                    >
                        <div
                            class="page-calendar__week-head"
                            :data-today="iso === todayIso()"
                        >
                            {{ weekLabels[index] }}
                            <br>
                            {{ iso.slice(8) }}
                        </div>
                        <div class="page-calendar__week-body">
                            <button
                                v-for="row in bookingsForIso(iso)"
                                :key="row.id"
                                type="button"
                                class="page-calendar__event"
                                :data-kind="row.resourceKind"
                                @click="selectDay(iso)"
                            >
                                <span class="page-calendar__event-time">{{ clock(row.startsAt) }}</span>
                                <span class="page-calendar__event-title">{{ row.title }}</span>
                            </button>
                            <button
                                v-if="!bookingsForIso(iso).length"
                                type="button"
                                class="page-calendar__empty"
                                @click="selectDay(iso)"
                            >
                                Свободно
                            </button>
                        </div>
                    </div>
                </div>

                <div
                    v-else
                    class="page-calendar__month"
                >
                    <div
                        v-for="label in weekLabels"
                        :key="label"
                        class="page-calendar__month-label"
                    >
                        {{ label }}
                    </div>
                    <button
                        v-for="cell in monthCells"
                        :key="cell.iso + cell.inMonth"
                        type="button"
                        class="page-calendar__month-cell"
                        :data-muted="!cell.inMonth"
                        :data-today="cell.iso === todayIso()"
                        :aria-pressed="cell.iso === day"
                        @click="selectDay(cell.iso)"
                    >
                        <span class="page-calendar__month-num">{{ Number(cell.iso.slice(8)) }}</span>
                        <span
                            v-for="row in bookingsForIso(cell.iso).slice(0, 3)"
                            :key="row.id"
                            class="page-calendar__dot"
                        >
                            {{ clock(row.startsAt) }} {{ row.title }}
                        </span>
                    </button>
                </div>
            </div>

            <aside class="page-calendar__side">
                <h2 class="page-calendar__side-title">Новая запись</h2>
                <form
                    class="page-calendar__form"
                    @submit.prevent="add"
                >
                    <p
                        v-if="error"
                        class="page-calendar__error"
                    >
                        {{ error }}
                    </p>
                    <input
                        v-model="title"
                        class="ui-field__control"
                        placeholder="Что записываем"
                    >
                    <select
                        v-model="jobId"
                        class="ui-field__control"
                    >
                        <option value="">
                            Связать с заказом
                        </option>
                        <option
                            v-for="job in store.jobs"
                            :key="job.id"
                            :value="job.id"
                        >
                            {{ job.title }}
                        </option>
                    </select>
                    <label>
                        Кто работает
                        <select
                            v-model="masterId"
                            class="ui-field__control"
                        >
                            <option
                                v-for="row in WORKSHOP_MASTERS"
                                :key="row.id"
                                :value="row.id"
                            >
                                {{ row.title }}
                            </option>
                        </select>
                    </label>
                    <label>
                        Какой пост (место в цехе)
                        <select
                            v-model="bayId"
                            class="ui-field__control"
                        >
                            <option
                                v-for="row in WORKSHOP_BAYS"
                                :key="row.id"
                                :value="row.id"
                            >
                                {{ row.title }}
                            </option>
                        </select>
                    </label>
                    <label>
                        <input
                            v-model="bookBoth"
                            type="checkbox"
                        >
                        Занять и мастера, и пост на одно время
                    </label>
                    <p class="page-calendar__hint">
                        Если галочка снята — занят только пост, мастер может быть на другой работе.
                    </p>
                    <label>
                        Начало
                        <input
                            v-model.number="hour"
                            class="ui-field__control"
                            type="number"
                            min="8"
                            max="20"
                        >
                    </label>
                    <label>
                        Длительность, ч
                        <input
                            v-model.number="duration"
                            class="ui-field__control"
                            type="number"
                            min="1"
                            max="10"
                        >
                    </label>
                    <UiButton type="submit">
                        Записать
                    </UiButton>
                </form>

                <template v-if="selectedId">
                    <h2 class="page-calendar__side-title">Выбрано</h2>
                    <div
                        v-for="row in schedule.bookings.filter((item) => item.id === selectedId)"
                        :key="row.id"
                        class="page-calendar__form"
                    >
                        <strong>{{ row.title }}</strong>
                        <span>{{ clock(row.startsAt) }}–{{ clock(row.endsAt) }}</span>
                        <div class="page-detail__actions">
                            <UiButton
                                variant="ghost"
                                @click="shiftHours(-1, row.id)"
                            >
                                −1 ч
                            </UiButton>
                            <UiButton
                                variant="ghost"
                                @click="shiftHours(1, row.id)"
                            >
                                +1 ч
                            </UiButton>
                            <UiButton
                                variant="ghost"
                                @click="schedule.removeBooking(row.id); selectedId = ''"
                            >
                                Снять
                            </UiButton>
                        </div>
                        <NuxtLink
                            v-if="row.jobId"
                            :to="`/app/orders/${row.jobId}`"
                        >
                            Открыть заказ
                        </NuxtLink>
                    </div>
                </template>

                <template v-if="pending.length">
                    <h2 class="page-calendar__side-title">Заявки с сайта</h2>
                    <ul class="page-calendar__pending">
                        <li
                            v-for="row in pending"
                            :key="row.id"
                            class="page-calendar__pending-item"
                        >
                            <span>{{ row.title }}</span>
                            <UiButton
                                variant="ghost"
                                @click="schedule.confirmBooking(row.id)"
                            >
                                Ок
                            </UiButton>
                        </li>
                    </ul>
                </template>
            </aside>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/calendar' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
