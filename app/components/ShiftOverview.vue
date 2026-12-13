<script setup lang="ts">
import {formatMoney, formatDay} from '~/utils/format'
import {todayIso} from '~/utils/id'
import {JOB_STATUS_LABELS} from '@/constants/jobs'

const store = useWorkspaceStore()
const schedule = useScheduleStore()
const ui = useUiStore()
const fleet = useFleetStore()

const cursor = ref(0)
const jobs = computed(() => store.priorityJobs)
const job = computed(() => jobs.value[cursor.value] ?? jobs.value[0])
const vehicle = computed(() => job.value?.vehicleId ? fleet.getVehicle(job.value.vehicleId) : null)
const art = computed(() => jobVisual(job.value, vehicle.value))
const slots = computed(() => schedule.forDay(todayIso()).sort((a,b) => a.startsAt - b.startsAt))
const clock = new Intl.DateTimeFormat('ru-RU', {hour: '2-digit', minute: '2-digit'})
function change(delta: number) {
    cursor.value = (cursor.value + jobs.value.length + delta) % jobs.value.length
}
</script>

<template>
    <div class="shift">
        <section class="focus">
            <template v-if="job">
                <header>
                    <NuxtLink :to="'/app/orders/' + job.id">{{ job.title }} <Glyph name="up" /></NuxtLink>
                    <div v-if="jobs.length > 1">
                        <button aria-label="Предыдущий заказ" @click="change(-1)"><Glyph name="back" /></button>
                        <button aria-label="Следующий заказ" @click="change(1)"><Glyph name="next" /></button>
                    </div>
                </header>
                <p>{{ job.clientName }} · до {{ formatDay(job.due) }}</p>
                <div class="visual">
                    <VehicleArt v-if="art" :value="art" />
                    <div v-else class="summary">
                        <Glyph :name="vehicle ? 'cars' : 'orders'" />
                        <strong>{{ vehicle ? [vehicle.make, vehicle.model, vehicle.plate].filter(Boolean).join(' ') : formatMoney(job.amount) }}</strong>
                    </div>
                    <span>{{ job.stage || JOB_STATUS_LABELS[job.status] }}</span>
                </div>
                <div class="settlement">
                    <div>Оплачено <b>{{ formatMoney(store.paidForJob(job.id)) }}</b></div>
                    <progress :value="store.paidForJob(job.id)" :max="job.amount || 1" aria-label="Оплата заказа" />
                    <div>К оплате <b>{{ formatMoney(store.jobDebt(job.id)) }}</b></div>
                </div>
            </template>
            <template v-else>
                <h2>Открытых заказов нет</h2>
                <UiButton @click="ui.openJob()">Создать заказ</UiButton>
            </template>
        </section>
        <section class="agenda">
            <header><h2>Расписание</h2><NuxtLink to="/app/calendar">Календарь <Glyph name="up" /></NuxtLink></header>
            <NuxtLink v-for="slot in slots.slice(0,4)" :key="slot.id" class="slot" to="/app/calendar">
                <time>{{ clock.format(slot.startsAt) }}</time><span>{{ slot.title }}</span>
            </NuxtLink>
            <p v-if="!slots.length">Сегодня записей нет. Выберите время в календаре, чтобы добавить клиента.</p>
        </section>
    </div>
</template>

<style scoped lang="scss">
.shift { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr); gap: 16px; }
.focus {
    display: flex; flex-direction: column;
    header { margin: 0; }
    header a { color: inherit; font-size: 19px; line-height: 1.18; letter-spacing: -.035em; font-weight: 560; white-space: normal; overflow-wrap: anywhere; }
    header a:hover { color: var(--color-accent); }
    header div { display: flex; gap: 4px; }
    button { background: var(--color-ground); padding: 8px; border-radius: 24px; }
    button:hover { color: var(--color-accent); }
    p { margin-top: 5px; font-size: 13px; color: var(--color-muted); }
}
.visual {
    flex: 1; position: relative; display: grid; place-items: center;
    .summary {
        min-height: 165px; width: 100%; display: grid; align-content: center; gap: 8px;
        padding: 46px 16px 16px; background: var(--color-ground); border-radius: 14px; margin: 10px 0;
        svg { color: var(--color-accent); width: 32px; height: 32px; }
        strong { font-weight: 530; font-size: 22px; overflow-wrap: anywhere; }
    }
    span { position: absolute; top: 12%; right: 0; font-size: 12px; color: #222b0a; background: #d3fa82; padding: 5px 12px; border-radius: 22px; }
}
.settlement {
    display: flex; align-items: center; flex-wrap: wrap; gap: 15px; font-size: 12px; color: var(--color-muted);
    b { display: block; font-size: 16px; color: var(--color-ink); font-weight: 540; }
    progress { width: 0; flex: 1; accent-color: var(--color-accent); height: 7px; }
}
.shift .agenda {
    background: var(--color-accent-soft); display: flex; flex-direction: column;
    p { font-size: 15px; color: var(--color-ink-soft); margin: auto 0; max-width: 32ch; }
}
.slot {
    display: flex; align-items: center; gap: 14px; padding: 12px; font-size: 14px; margin-bottom: 6px;
    background: var(--color-sheet); border-radius: 12px; overflow-wrap: anywhere;
    time { color: var(--color-accent); }
    &:hover { color: var(--color-accent); }
}
@media (max-width: 1000px) { .shift { grid-template-columns: minmax(0, 1fr); } }
</style>
