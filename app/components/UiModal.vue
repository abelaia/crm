<script setup lang="ts">
defineProps<{
    title: string
}>()

const emit = defineEmits<{
    close: []
}>()

function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
    <Teleport to="body">
        <div class="ui-modal" role="dialog" aria-modal="true">
            <button
                type="button"
                class="ui-modal__backdrop"
                aria-label="Закрыть"
                @click="emit('close')"
            />
            <div class="ui-modal__panel">
                <div class="ui-modal__head">
                    <h2 class="ui-modal__title">{{ title }}</h2>
                    <button
                        type="button"
                        class="ui-modal__close"
                        aria-label="Закрыть"
                        @click="emit('close')"
                    >
                        <Glyph name="close" />
                    </button>
                </div>
                <slot />
            </div>
        </div>
    </Teleport>
</template>

<style lang="scss">
@use '@/assets/styles/components/ui-modal' as *;
</style>
