<script setup lang="ts">
import {BRAND} from '@/constants/brand'
</script>

<template>
    <span class="wordmark"><img src="/brand/rotor.png" width="36" height="36" alt="">{{ BRAND.name }}</span>
</template>

<style scoped>
.wordmark {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 29px;
    line-height: 1;
    font-weight: 720;
    letter-spacing: -.065em;
}
</style>
