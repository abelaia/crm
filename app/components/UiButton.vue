<script setup lang="ts">
withDefaults(defineProps<{
    variant?: 'primary' | 'ghost' | 'quiet'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
}>(), {
    variant: 'primary',
    type: 'button',
    disabled: false,
})
</script>

<template>
    <button
        :type="type"
        class="ui-button"
        :class="[`ui-button_${variant}`]"
        :disabled="disabled"
    >
        <slot />
    </button>
</template>

<style lang="scss">
@use '@/assets/styles/components/ui-button' as *;
</style>
