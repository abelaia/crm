<script setup lang="ts">
import {BODY_ZONES, SEAT_ZONES} from '@/constants/inspection'

const emit = defineEmits<{
    pick: [zone: string]
}>()

const marks = defineModel<string[]>('marks', {default: () => []})

function toggle(id: string) {
    if (marks.value.includes(id)) marks.value = marks.value.filter(item => item !== id)
    else marks.value = [...marks.value, id]
    emit('pick', id)
}
</script>

<template>
    <div>
        <svg viewBox="0 0 100 90" role="img" aria-label="Схема кузова" style="width: 100%; max-width: 22rem; background: #1a1c1e; border-radius: 12px">
            <rect v-for="zone in BODY_ZONES" :key="zone.id"
                :x="zone.x" :y="zone.y" :width="zone.w" :height="zone.h"
                :fill="marks.includes(zone.id) ? '#c1fa63' : '#2c2f33'"
                stroke="#555" rx="2"
                style="cursor: pointer"
                @click="toggle(zone.id)"
            >
                <title>{{ zone.label }}</title>
            </rect>
        </svg>
        <p style="margin-top: 0.75rem; font-size: 0.85rem">Салон</p>
        <div style="display: flex; flex-wrap: wrap; gap: 0.35rem">
            <button
                v-for="zone in SEAT_ZONES"
                :key="zone.id"
                type="button"
                class="ui-button"
                :style="{background: marks.includes(zone.id) ? 'var(--color-accent)' : ''}"
                @click="toggle(zone.id)"
            >
                {{ zone.label }}
            </button>
        </div>
    </div>
</template>
