<script setup lang="ts">
const toast = useToastStore()
</script>

<template>
    <div class="app-toast" aria-live="polite" role="status">
        <transition-group name="toast" tag="div" class="app-toast__list">
            <div
                v-for="item in toast.items"
                :key="item.id"
                class="app-toast__item"
                :class="`app-toast__item_${item.kind}`"
            >
                <span>{{ item.message }}</span>
                <button type="button" class="app-toast__close" aria-label="Закрыть уведомление" @click="toast.dismiss(item.id)"><Glyph name="close" /></button>
            </div>
        </transition-group>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/components/app-toast' as *;
</style>