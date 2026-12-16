<script setup lang="ts">
import {drawing, type GlyphName} from '@/constants/glyphs'

const props = defineProps<{name: GlyphName}>()
const icon = computed(() => drawing(props.name))
</script>

<template>
    <svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24"
        fill="none" stroke-linecap="round" stroke-linejoin="round" style="flex:none">
        <path v-if="icon.shade" :d="icon.shade" fill="currentColor" fill-opacity="0.16" />
        <path v-if="icon.line" :d="icon.line" stroke="currentColor" stroke-width="1.8" />
        <path v-if="icon.solid" :d="icon.solid" fill="currentColor" />
    </svg>
</template>
