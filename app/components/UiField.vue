<script setup lang="ts">
withDefaults(defineProps<{
    label: string
    hint?: string
    error?: string
    forId?: string
}>(), {
    hint: '',
    error: '',
    forId: undefined,
})
</script>

<template>
    <label class="ui-field" :for="forId">
        <span class="ui-field__label">{{ label }}</span>
        <slot />
        <span v-if="error" class="ui-field__error">{{ error }}</span>
        <span v-else-if="hint" class="ui-field__hint">{{ hint }}</span>
    </label>
</template>

<style lang="scss">
@use '@/assets/styles/components/ui-field' as *;
</style>
