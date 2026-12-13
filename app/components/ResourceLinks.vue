<script setup lang="ts">
import {LINK_KIND_LABEL, type LinkKind} from '@/constants/links'

defineProps<{
    kind?: LinkKind | 'all'
    compact?: boolean
}>()

const settings = useSettingsStore()

const groups = computed(() => {
    const list = settings.visibleLinks
    const materials = list.filter(item => item.kind === 'materials')
    const ideas = list.filter(item => item.kind === 'ideas')
    return {materials, ideas}
})
</script>

<template>
    <div class="resource-links" :class="{'resource-links_compact': compact}">
        <template v-if="kind !== 'ideas'">
            <p v-if="kind === 'all' || !kind" class="resource-links__kind">{{ LINK_KIND_LABEL.materials }}</p>
            <ul class="resource-links__list">
                <li v-for="item in groups.materials" :key="item.id">
                    <a
                        class="resource-links__item"
                        :href="item.url"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <span class="resource-links__title">{{ item.title }}</span>
                        <span class="resource-links__hint">{{ item.hint }}</span>
                    </a>
                </li>
            </ul>
            <p v-if="!groups.materials.length" class="resource-links__empty">Нет ссылок на материалы</p>
        </template>

        <template v-if="kind !== 'materials'">
            <p v-if="kind === 'all' || !kind" class="resource-links__kind">{{ LINK_KIND_LABEL.ideas }}</p>
            <ul class="resource-links__list">
                <li v-for="item in groups.ideas" :key="item.id">
                    <a
                        class="resource-links__item"
                        :href="item.url"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <span class="resource-links__title">{{ item.title }}</span>
                        <span class="resource-links__hint">{{ item.hint }}</span>
                    </a>
                </li>
            </ul>
            <p v-if="!groups.ideas.length" class="resource-links__empty">Нет ссылок на идеи</p>
        </template>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/components/resource-links' as *;
</style>
