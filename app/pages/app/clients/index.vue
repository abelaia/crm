<script setup lang="ts">
import {formatDay} from '~/utils/format'

const store = useWorkspaceStore()
const ui = useUiStore()
const query = ref('')

const filtered = computed(() => {
    const q = query.value.trim().toLowerCase()
    const list = store.clients.map(client => ({
        client,
        stats: store.clientStats(client.id),
    }))
    if (!q) return list
    return list.filter(({client}) =>
        client.name.toLowerCase().includes(q)
        || client.phone.includes(q)
        || client.note.toLowerCase().includes(q),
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
            <UiButton variant="quiet" @click="ui.openClient()">Добавить клиента</UiButton>
        </div>

        <div class="page-clients__sheet">
            <div class="page-clients__sheet-head" aria-hidden="true">
                <span>Клиент</span>
                <span>Телефон</span>
                <span>Заказы</span>
                <span>Был</span>
            </div>
            <ul class="page-clients__list stagger">
                <li v-for="{client, stats} in filtered" :key="client.id">
                    <NuxtLink :to="`/app/clients/${client.id}`" class="page-clients__row">
                        <span class="page-clients__who" :data-initial="client.name.slice(0, 1).toUpperCase()">
                            <span class="page-clients__name">{{ client.name }}</span>
                            <span v-if="client.note" class="page-clients__note">{{ client.note }}</span>
                        </span>
                        <span class="page-clients__phone">{{ client.phone || '—' }}</span>
                        <span class="page-clients__jobs">{{ stats.jobsCount }}</span>
                        <span class="page-clients__when">{{ stats.lastAt ? formatDay(stats.lastAt) : '—' }}</span>
                    </NuxtLink>
                </li>
            </ul>
            <p v-if="!filtered.length" class="page-clients__empty">
                {{ query ? 'Никого не нашли по запросу.' : 'Пока никого нет. Когда клиент позвонит — запишите имя и телефон.' }}
            </p>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/clients' as *;
</style>
