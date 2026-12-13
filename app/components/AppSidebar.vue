<script setup lang="ts">
import {NAV_ICONS} from '@/constants/brand'
import {NAV_LINKS} from '@/constants/navigation'

const route = useRoute()

function isActive(path: string) {
    if (path === '/app') return route.path === '/app'
    return route.path.startsWith(path)
}
</script>

<template>
    <aside class="app-sidebar" aria-label="Навигация">
        <div class="app-sidebar__brand">
            <NuxtLink to="/app" class="app-sidebar__brand-link">
                <BrandMark />
                <span class="app-sidebar__brand-text">
                    <span class="app-sidebar__name">Наряд</span>
                    <span class="app-sidebar__tag">рабочее место</span>
                </span>
            </NuxtLink>
        </div>

        <nav class="app-sidebar__nav">
            <NuxtLink
                v-for="link in NAV_LINKS"
                :key="link.to"
                :to="link.to"
                class="app-sidebar__link"
                :class="{'app-sidebar__link_active': isActive(link.to)}"
            >
                <img
                    class="app-sidebar__link-icon"
                    :src="NAV_ICONS[link.icon]"
                    alt=""
                    width="20"
                    height="20"
                    loading="lazy"
                    decoding="async"
                >
                <span>{{ link.label }}</span>
            </NuxtLink>
        </nav>

        <div class="app-sidebar__foot">
            <p class="app-sidebar__hint">Демо-данные. База подключится позже.</p>
        </div>
    </aside>
</template>

<style lang="scss">
@use '@/assets/styles/components/app-sidebar' as *;
</style>
