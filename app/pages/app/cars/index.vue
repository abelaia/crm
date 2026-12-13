<script setup lang="ts">
const fleet = useFleetStore()
const store = useWorkspaceStore()
const query = ref('')
const make = ref('')
const model = ref('')
const plate = ref('')
const vin = ref('')
const clientId = ref(store.clients[0]?.id || '')
const warn = ref('')

const list = computed(() => fleet.searchVehicles(query.value))

function add() {
    warn.value = ''
    const saved = fleet.saveVehicle({
        clientId: clientId.value,
        make: make.value,
        model: model.value,
        year: null,
        plate: plate.value,
        vin: vin.value,
        mileage: null,
        notes: '',
    })
    if (!saved) {
        warn.value = 'Проверьте VIN'
        return
    }
    if (saved.duplicates.length) warn.value = 'Похожая машина уже есть — проверьте номер или VIN'
    make.value = ''
    model.value = ''
    plate.value = ''
    vin.value = ''
}
</script>

<template>
    <div class="page-clients">
        <div class="page-clients__toolbar">
            <label class="page-clients__search">
                <span class="sr-only">Найти машину</span>
                <input v-model="query" type="search" placeholder="Номер, VIN, марка">
            </label>
        </div>
        <form class="page-clients__sheet" style="padding: 1rem; display: grid; gap: 0.6rem" @submit.prevent="add">
            <p v-if="warn">{{ warn }}</p>
            <select v-model="clientId" class="ui-field__control">
                <option v-for="client in store.clients" :key="client.id" :value="client.id">{{ client.name }}</option>
            </select>
            <input v-model="make" class="ui-field__control" placeholder="Марка">
            <input v-model="model" class="ui-field__control" placeholder="Модель">
            <input v-model="plate" class="ui-field__control" placeholder="Госномер с пробелами или без">
            <input v-model="vin" class="ui-field__control" placeholder="VIN">
            <UiButton type="submit">Добавить автомобиль</UiButton>
        </form>
        <ul class="page-clients__list">
            <li v-for="car in list" :key="car.id">
                <NuxtLink :to="`/app/cars/${car.id}`" class="page-clients__row">
                    <span class="page-clients__name">{{ car.make }} {{ car.model }}</span>
                    <span>{{ car.plate || 'без номера' }}</span>
                    <span>{{ store.getClient(car.clientId)?.name }}</span>
                </NuxtLink>
            </li>
        </ul>
        <p v-if="!list.length" class="page-clients__empty">Машин пока нет. Заказ без автомобиля тоже можно оформить.</p>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/clients' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
