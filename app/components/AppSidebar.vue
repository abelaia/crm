<script setup lang="ts">
import {NAV_LINKS} from '@/constants/navigation'

const route = useRoute()

function isActive(path: string) {
    if (path === '/') return route.path === '/'
    return route.path.startsWith(path)
}
</script>

<template>
    <aside class="app-sidebar" aria-label="Навигация">
        <div class="app-sidebar__brand">
            <NuxtLink to="/" class="app-sidebar__brand-link">
                <span class="app-sidebar__mark" aria-hidden="true">
                    <svg viewBox="0 0 32 32" fill="none">
                        <path
                            d="M6 22c6-2 8-10 10-14 2 4 4 12 10 14"
                            stroke="currentColor"
                            stroke-width="2.2"
                            stroke-linecap="round"
                        />
                        <path
                            d="M16 8v14"
                            stroke="currentColor"
                            stroke-width="2.2"
                            stroke-linecap="round"
                            opacity="0.45"
                        />
                    </svg>
                </span>
                <span class="app-sidebar__brand-text">
                    <span class="app-sidebar__name">Нить</span>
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
                <span class="app-sidebar__link-icon" aria-hidden="true">
                    <svg v-if="link.icon === 'today'" viewBox="0 0 24 24" fill="none">
                        <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" stroke-width="1.7" />
                        <path d="M8 3.5v3M16 3.5v3M3.5 10h17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
                    </svg>
                    <svg v-else-if="link.icon === 'orders'" viewBox="0 0 24 24" fill="none">
                        <path d="M5 7h14M5 12h10M5 17h12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
                    </svg>
                    <svg v-else-if="link.icon === 'clients'" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="9" r="3.2" stroke="currentColor" stroke-width="1.7" />
                        <path d="M5.5 19c1.4-3 3.8-4.5 6.5-4.5S16.1 16 17.5 19" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" fill="none">
                        <path d="M6 8.5h12v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9Z" stroke="currentColor" stroke-width="1.7" />
                        <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" stroke="currentColor" stroke-width="1.7" />
                    </svg>
                </span>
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
