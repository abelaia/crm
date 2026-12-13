<script setup lang="ts">
import {formatDay} from '~/utils/format'

const store = useWorkspaceStore()
const query = ref('')

const filtered = computed(() => {
    const q = query.value.trim().toLowerCase()
    if (!q) return store.clients
    return store.clients.filter(c =>
        c.name.toLowerCase().includes(q)
        || c.phone.includes(q)
        || c.note.toLowerCase().includes(q),
    )
})
</script>

<template>
    <div class="page-clients">
        <div class="page-clients__toolbar">
            <label class="page-clients__search">
                <span class="sr-only">Найти клиента</span>
                <input
                    v-model="query"
                    type="search"
                    placeholder="Имя, телефон или заметка"
                    autocomplete="off"
                >
            </label>
            <UiButton variant="quiet">Добавить клиента</UiButton>
        </div>

        <div class="page-clients__sheet">
            <div class="page-clients__sheet-head" aria-hidden="true">
                <span>Клиент</span>
                <span>Телефон</span>
                <span>Заказы</span>
                <span>Был</span>
            </div>
            <ul class="page-clients__list stagger">
                <li v-for="client in filtered" :key="client.id">
                    <button type="button" class="page-clients__row">
                        <span class="page-clients__who">
                            <span class="page-clients__name">{{ client.name }}</span>
                            <span v-if="client.note" class="page-clients__note">{{ client.note }}</span>
                        </span>
                        <span class="page-clients__phone">{{ client.phone }}</span>
                        <span class="page-clients__jobs">{{ client.jobsCount }}</span>
                        <span class="page-clients__when">{{ formatDay(client.lastAt) }}</span>
                    </button>
                </li>
            </ul>
            <p v-if="!filtered.length" class="page-clients__empty">
                Никого не нашли по этому запросу.
            </p>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/clients' as *;
</style>
