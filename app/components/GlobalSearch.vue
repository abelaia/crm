<script setup lang="ts">
const store = useWorkspaceStore()
const ui = useUiStore()
const router = useRouter()
const inputRef = ref<HTMLInputElement | null>(null)

const results = computed(() => store.searchAll(store.globalQuery))

watch(() => ui.searchOpen, async (open) => {
    if (!open) return
    await nextTick()
    inputRef.value?.focus()
})

function go(path: string) {
    ui.toggleSearch(false)
    store.globalQuery = ''
    router.push(path)
}
</script>

<template>
    <div v-if="ui.searchOpen" class="global-search">
        <div class="global-search__panel">
            <input
                ref="inputRef"
                v-model="store.globalQuery"
                class="global-search__input"
                type="search"
                placeholder="Клиент, заказ, телефон…"
                autocomplete="off"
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
                        @click="go(`/app/orders/${job.id}`)"
                    >
                        <p class="global-search__title">{{ job.title }}</p>
                        <p class="global-search__meta">{{ job.clientName }}</p>
                    </button>
                </div>
                <p
                    v-if="!results.clients.length && !results.jobs.length"
                    class="global-search__empty"
                >
                    Ничего не нашли
                </p>
            </template>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/components/global-search' as *;
</style>
