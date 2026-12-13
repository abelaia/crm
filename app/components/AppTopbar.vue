<script setup lang="ts">
import {PAGE_META} from '@/constants/navigation'

const route = useRoute()

const meta = computed(() => {
    const hit = Object.entries(PAGE_META).find(([path]) =>
        path === '/' ? route.path === '/' : route.path.startsWith(path),
    )
    return hit?.[1] ?? {title: 'Нить', lead: ''}
})
</script>

<template>
    <header class="app-topbar">
        <div class="app-topbar__copy">
            <h1 class="app-topbar__title">{{ meta.title }}</h1>
            <p class="app-topbar__lead">{{ meta.lead }}</p>
        </div>
        <div class="app-topbar__actions">
            <button
                type="button"
                class="app-topbar__btn app-topbar__btn_ghost"
                disabled
                title="Скоро"
            >
                Поиск
            </button>
            <button type="button" class="app-topbar__btn app-topbar__btn_primary">
                Новый заказ
            </button>
        </div>
    </header>
</template>

<style lang="scss">
@use '@/assets/styles/components/app-topbar' as *;
</style>
