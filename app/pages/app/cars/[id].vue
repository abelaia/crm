<script setup lang="ts">
import {JOB_STATUS_LABELS} from '@/constants/jobs'
import {formatDay, formatMoney} from '~/utils/format'

import {cleanVisual, type VehicleVisual} from '@/utils/vehicleArt'
const visual = ref<VehicleVisual>({})
const route = useRoute()
const fleet = useFleetStore()
const store = useWorkspaceStore()
const car = computed(() => fleet.getVehicle(String(route.params.id)))
const owner = computed(() => car.value ? store.getClient(car.value.clientId) : null)
const history = computed(() => store.jobs.filter(job => job.vehicleId === car.value?.id))

const leather = ref('')
const thread = ref('')
const supplier = ref('')
watch(car, (value) => {
    visual.value = cleanVisual(value) || {}
    leather.value = value?.leather || ''
    thread.value = value?.threadColor || ''
    supplier.value = value?.supplier || ''
}, {immediate: true})

function savePrefs() {
    if (!car.value) return
    fleet.saveVehicle({...car.value, ...visual.value, make:visual.value.make || car.value.make, model:visual.value.model ?? car.value.model, leather: leather.value, threadColor: thread.value, supplier: supplier.value})
}
</script>

<template>
    <div v-if="car" class="page-detail">
        <div class="page-detail__nav">
            <NuxtLink to="/app/cars" class="page-detail__back">Ко всем машинам</NuxtLink>
        </div>
        <section class="page-detail__hero">
            <VehicleArt v-if="visual.body" :value="visual" />
            <h2 class="page-detail__title">{{ car.make }} {{ car.model }}</h2>
            <p class="page-detail__lead">{{ car.plate || 'без номера' }} · VIN {{ car.vin || '—' }}</p>
            <p class="page-detail__lead">Владелец: {{ owner?.name || '—' }}</p>
            <p class="page-detail__lead">Данные прошлого владельца скрыты.</p>
            <select class="ui-field__control" @change="fleet.transferOwnership(car.id, ($event.target as HTMLSelectElement).value)">
                <option value="">Сменить владельца</option>
                <option v-for="client in store.clients" :key="client.id" :value="client.id">{{ client.name }}</option>
            </select>
        </section>
        <section class="page-detail__panel">
            <h3 class="page-detail__panel-title">Предпочтения ателье</h3>
            <VehiclePicker v-model="visual" />
            <UiField label="Кожа / материал">
                <input v-model="leather" class="ui-field__control">
            </UiField>
            <UiField label="Цвет нити">
                <input v-model="thread" class="ui-field__control">
            </UiField>
            <UiField label="Поставщик">
                <input v-model="supplier" class="ui-field__control">
            </UiField>
            <UiButton @click="savePrefs">Сохранить</UiButton>
        </section>
        <section class="page-detail__panel">
            <h3 class="page-detail__panel-title">История этой машины</h3>
            <NuxtLink v-for="job in history" :key="job.id" :to="`/app/orders/${job.id}`" class="page-detail__row">
                <div>
                    <p class="page-detail__row-title">{{ job.title }}</p>
                    <p class="page-detail__row-meta">{{ JOB_STATUS_LABELS[job.status] }} · {{ formatDay(job.due) }}</p>
                </div>
                <span>{{ formatMoney(job.amount) }}</span>
            </NuxtLink>
            <p v-if="!history.length" class="page-detail__empty">Заказов на эту машину ещё не было.</p>
        </section>
    </div>
    <p v-else class="page-detail__missing">Машина не найдена.</p>
</template>

<style lang="scss">
@use '@/assets/styles/pages/detail' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
