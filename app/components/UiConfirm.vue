<script setup lang="ts">
const ui = useUiStore()

function cancel() {
    ui.resolveConfirm(false)
}

function accept() {
    ui.resolveConfirm(true)
}
</script>

<template>
    <UiModal
        v-if="ui.confirm"
        :title="ui.confirm.title"
        @close="cancel()"
    >
        <p class="ui-confirm__text">{{ ui.confirm.message }}</p>
        <div class="ui-modal__actions">
            <UiButton type="button" variant="ghost" @click="cancel()">Отмена</UiButton>
            <UiButton type="button" :variant="ui.confirm.danger ? 'primary' : 'primary'" @click="accept()">
                {{ ui.confirm.confirmLabel }}
            </UiButton>
        </div>
    </UiModal>
</template>

<style lang="scss">
.ui-confirm__text {
    margin: 0 0 1.25rem;
    color: var(--color-ink-soft);
    line-height: var(--line-height-body);
}
</style>