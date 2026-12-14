<script setup lang="ts">
import {PAGE_META} from '@/constants/navigation'
import {todayLabel} from '~/utils/format'
const route = useRoute()
const ui = useUiStore()
const settings = useSettingsStore()
const prefs = usePrefsStore()
const title = computed(() => PAGE_META[route.path.split('/').slice(0, 3).join('/')]?.title ?? 'Ротор')
</script>

<template>
    <header class="app-topbar">
        <NuxtLink to="/" aria-label="На главную"><img src="/brand/rotor.png" width="30" alt=""></NuxtLink>
        <h1>{{ title }}</h1>
        <span v-if="route.path === '/app'">{{ todayLabel() }}</span>
        <NuxtLink v-if="route.path === '/app' && settings.workspaceMode === 'demo'" class="demo-link" to="/app/settings" title="Начать свои записи">Демо <Glyph name="up" /></NuxtLink>
        <button
            class="find"
            type="button"
            aria-label="Открыть поиск"
            title="Поиск по клиентам и заказам. Горячая клавиша: Ctrl+K (на Mac ⌘K), работает и на русской раскладке"
            @click="ui.toggleSearch(true)"
        >
            <Glyph name="search" />
            <span>Поиск</span>
            <kbd>Ctrl+K</kbd>
        </button>
        <GlobalSearch />
        <button class="find" type="button" aria-label="Тема" @click="prefs.toggleTheme()"><Glyph :name="prefs.state.theme === 'dark' ? 'sun' : 'moon'" /></button>
        <button class="cta" aria-label="Новый заказ" @click="ui.openJob()"><Glyph name="plus" /><span>Новый заказ</span></button>
    </header>
</template>

<style lang="scss">
@use '@/assets/styles/components/app-topbar';
</style>
