<script setup lang="ts">
import {PAGE_META} from '@/constants/navigation'

const route = useRoute()
const ui = useUiStore()
const settings = useSettingsStore()

const meta = computed(() => {
    const entries = Object.entries(PAGE_META).sort((a, b) => b[0].length - a[0].length)
    const hit = entries.find(([path]) =>
        path === '/app' ? route.path === '/app' : route.path.startsWith(path),
    )
    return hit?.[1] ?? {title: 'Наряд', lead: ''}
})

const lead = computed(() => {
    const shop = settings.shopName
    return meta.value.lead ? `${shop} · ${meta.value.lead}` : shop
})
</script>

<template>
    <header class="app-topbar">
        <div class="app-topbar__copy">
            <h1 class="app-topbar__title">{{ meta.title }}</h1>
            <p class="app-topbar__lead">{{ lead }}</p>
        </div>
        <div class="app-topbar__actions">
            <div class="app-topbar__search-wrap">
                <button
                    type="button"
                    class="app-topbar__btn app-topbar__btn_ghost"
                    @click="ui.toggleSearch()"
                >
                    Поиск
                    <kbd class="app-topbar__kbd">Ctrl K</kbd>
                </button>
                <GlobalSearch />
            </div>
            <button
                type="button"
                class="app-topbar__btn app-topbar__btn_primary"
                @click="ui.openJob()"
            >
                Новый заказ
            </button>
        </div>
    </header>
</template>

<style lang="scss">
@use '@/assets/styles/components/app-topbar' as *;
</style>