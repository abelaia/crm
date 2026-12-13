<script setup lang="ts">
import {syncImageReady} from '@/utils/imageReady'

const props = withDefaults(
    defineProps<{
        src?: string
        alt?: string
        label?: string
        aspect?: string
        rounded?: 'md' | 'lg' | 'xl'
    }>(),
    {
        alt: '',
        label: 'Слот под изображение',
        aspect: '16 / 10',
        rounded: 'lg',
    },
)

const ready = ref(false)
const imgRef = ref<HTMLImageElement | null>(null)

watch(
    () => props.src,
    () => {
        ready.value = false
        nextTick(() => syncImageReady(imgRef.value, ready))
    },
)

function onLoad() {
    ready.value = true
}

function onError() {
    ready.value = false
}

onMounted(() => {
    nextTick(() => syncImageReady(imgRef.value, ready))
})
</script>

<template>
    <div
        class="glass-slot"
        :class="[`glass-slot_rounded_${rounded}`, {'glass-slot_ready': ready}]"
        :style="{'--glass-slot-aspect': aspect}"
    >
        <img
            v-if="src"
            ref="imgRef"
            class="glass-slot__img"
            :src="src"
            :alt="alt"
            loading="lazy"
            decoding="async"
            @load="onLoad"
            @error="onError"
        >
        <div v-if="!ready" class="glass-slot__placeholder">
            <span class="glass-slot__shine" aria-hidden="true" />
            <span class="glass-slot__label">{{ label }}</span>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/components/glass-slot' as *;
</style>