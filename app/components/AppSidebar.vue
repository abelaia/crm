<script setup lang="ts">
import {NAV_LINKS} from '@/constants/navigation'
const expanded = ref(false)
const route = useRoute()
watch(() => route.path, () => { expanded.value = false })
const settings = useSettingsStore()
const store = useWorkspaceStore()
</script>

<template>
    <aside class="app-sidebar" :class="{expanded}" @keydown.esc="expanded = false">
        <NuxtLink to="/"><BrandMark /></NuxtLink>
        <NuxtLink class="shop" to="/app/settings">
            <Glyph name="shop" /><span>{{ settings.shopName }}</span><Glyph name="next" />
        </NuxtLink>
        <nav aria-label="Разделы">
            <NuxtLink v-for="link in NAV_LINKS" :key="link.to" @click="expanded = false" :to="link.to"
                :class="{selected: link.to === '/app' ? $route.path === '/app' : $route.path.startsWith(link.to)}">
                <Glyph :name="link.icon" />{{ link.label }}
                <small v-if="link.icon === 'orders'">{{ store.openJobsCount }}</small>
            </NuxtLink>
            <button class="more" :aria-expanded="expanded" @click="expanded = !expanded">
                <Glyph name="more" />{{ expanded ? 'Свернуть' : 'Ещё' }}
            </button>
        </nav>
        <NuxtLink class="local" to="/app/settings">
            {{ settings.workspaceMode === 'demo' ? 'Пример' : 'Кабинет' }}
            <Glyph name="up" />
            <span>{{ settings.workspaceMode === 'demo' ? 'Учебные данные' : 'Данные в этом браузере' }}</span>
        </NuxtLink>
    </aside>
</template>

<style lang="scss">
@use '@/assets/styles/components/app-sidebar';
</style>
