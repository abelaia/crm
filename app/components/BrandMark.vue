<script setup lang="ts">
import {ASSET_SLOTS} from '@/constants/brand'
import {syncImageReady} from '@/utils/imageReady'

withDefaults(
    defineProps<{
        size?: 'sm' | 'md' | 'lg'
    }>(),
    {size: 'md'},
)

const ready = ref(false)
const imgRef = ref<HTMLImageElement | null>(null)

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
    <span
        class="brand-mark"
        :class="[`brand-mark_size_${size}`, {'brand-mark_ready': ready}]"
        aria-hidden="true"
    >
        <img
            ref="imgRef"
            class="brand-mark__img"
            :src="ASSET_SLOTS.logoMark"
            alt=""
            width="40"
            height="40"
            loading="eager"
            decoding="async"
            @load="onLoad"
            @error="onError"
        >
        <span v-if="!ready" class="brand-mark__fallback" />
    </span>
</template>

<style lang="scss">
@use '@/assets/styles/components/brand-mark' as *;
</style>