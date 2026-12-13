<script setup lang="ts">
const store = useWorkspaceStore()
const fleet = useFleetStore()
const ui = useUiStore()
const router = useRouter()
const inputRef = ref<HTMLInputElement | null>(null)

const results = computed(() => store.searchAll(store.globalQuery))

watch(() => ui.searchOpen, async (open) => {
    if (!open) return
    await nextTick()
    inputRef.value?.focus()
})

function close() {
    ui.toggleSearch(false)
}

function go(path: string) {
    close()
    store.globalQuery = ''
    router.push(path)
}
</script>

<template>
    <Teleport to="body">
        <button
            v-if="ui.searchOpen"
            type="button"
            class="global-search__backdrop"
            aria-label="Закрыть поиск"
            @click="close"
        />
        <div v-if="ui.searchOpen" class="global-search">
            <div class="global-search__panel" role="dialog" aria-modal="true" aria-label="Поиск">
                <input
                    ref="inputRef"
                    v-model="store.globalQuery"
                    class="global-search__input"
                    type="search"
                    placeholder="Клиент, заказ, телефон…"
                    autocomplete="off"
                    maxlength="120"
                >
                <template v-if="store.globalQuery.trim()">
                    <div v-if="results.clients.length" class="global-search__group">
                        <p class="global-search__label">Клиенты</p>
                        <button
                            v-for="client in results.clients"
                            :key="client.id"
                            type="button"
                            class="global-search__item"
                            @click="go(`/app/clients/${client.id}`)"
                        >
                            <p class="global-search__title">{{ client.name }}</p>
                            <p class="global-search__meta">{{ client.phone || 'без телефона' }}</p>
                        </button>
                    </div>
                    <div v-if="results.jobs.length" class="global-search__group">
                        <p class="global-search__label">Заказы</p>
                        <button
                            v-for="job in results.jobs"
                            :key="job.id"
                            type="button"
                            class="global-search__item"
                            @click="ui.peekJobId = job.id; close()"
                        >
                            <p class="global-search__title">{{ job.title }}</p>
                            <p class="global-search__meta">{{ job.clientName }}</p>
                        </button>
                    </div>
                    <div v-if="fleet.searchVehicles(store.globalQuery).length" class="global-search__group">
                        <p class="global-search__label">Авто</p>
                        <button
                            v-for="car in fleet.searchVehicles(store.globalQuery).slice(0, 6)"
                            :key="car.id"
                            type="button"
                            class="global-search__item"
                            @click="go(`/app/cars/${car.id}`)"
                        >
                            <p class="global-search__title">{{ car.make }} {{ car.model }} {{ car.plate }}</p>
                            <p class="global-search__meta">{{ car.vin || 'без VIN' }}</p>
                        </button>
                    </div>
                    <p
                        v-if="!results.clients.length && !results.jobs.length && !fleet.searchVehicles(store.globalQuery).length"
                        class="global-search__empty"
                    >
                        Ничего не нашли
                    </p>
                </template>
                <p v-else class="global-search__hint">Начните вводить имя, телефон или название заказа</p>
            </div>
        </div>
    </Teleport>
</template>

<style lang="scss">
@use '@/assets/styles/components/global-search' as *;
</style>