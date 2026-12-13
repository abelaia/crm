<script setup lang="ts">
import {PAGE_META} from '@/constants/navigation'
import {todayLabel} from '~/utils/format'
const route = useRoute()
const ui = useUiStore()
const prefs = usePrefsStore()
const title = computed(() => PAGE_META[route.path.split('/').slice(0, 3).join('/')]?.title ?? 'Наряд')
</script>

<template>
    <header class="app-topbar">
        <NuxtLink to="/" aria-label="На главную"><img src="/favicon.svg" width="30" alt=""></NuxtLink>
        <h1>{{ title }}</h1>
        <span v-if="route.path === '/app'">{{ todayLabel() }}</span>
        <button class="find" aria-label="Поиск" @click="ui.toggleSearch()">
            <Glyph name="search" /><span>Поиск</span><kbd>Ctrl K</kbd>
        </button>
        <GlobalSearch />
        <button class="find" type="button" aria-label="Тема" @click="prefs.toggleTheme()">{{ prefs.state.theme === 'dark' ? 'Светлая' : 'Тёмная' }}</button>
        <NuxtLink class="find" to="/app/assistant">GigaChat</NuxtLink>
        <button class="cta" aria-label="Новый заказ" @click="ui.openJob()"><Glyph name="plus" /><span>Новый заказ</span></button>
    </header>
</template>

<style lang="scss">
@use '@/assets/styles/components/app-topbar';
</style>
