<script setup lang="ts">
import {todayIso} from '@/utils/id'
import {slotFromHours} from '@/utils/booking'

definePageMeta({layout: 'marketing'})

const schedule = useScheduleStore()
const name = ref('')
const service = ref('Перетяжка руля')
const day = ref(todayIso())
const hour = ref(14)
const note = ref('')

function submit() {
    const slot = slotFromHours(day.value, hour.value, 2)
    const saved = schedule.saveBooking({
        title: `${service.value} · ${name.value}`,
        resourceKind: 'bay',
        resourceId: 'bay-1',
        status: 'pending',
        ...slot,
    })
    note.value = saved.ok
        ? 'Заявка принята и ждёт подтверждения мастера. История переноса сохранится в записи.'
        : 'Это время занято — выберите другое окно.'
}
</script>

<template>
    <main style="max-width: 28rem; margin: 2rem auto; padding: 1.5rem">
        <h1>Онлайн-запись</h1>
        <form style="display: grid; gap: 0.6rem" @submit.prevent="submit">
            <input v-model="name" class="ui-field__control" required placeholder="Имя">
            <input v-model="service" class="ui-field__control" placeholder="Услуга">
            <input v-model="day" class="ui-field__control" type="date">
            <input v-model.number="hour" class="ui-field__control" type="number" min="9" max="18">
            <button type="submit">Отправить заявку</button>
        </form>
        <p>{{ note }}</p>
        <NuxtLink to="/app/calendar">Кабинет мастера</NuxtLink>
    </main>
</template>
