<script setup lang="ts">
import type {Client} from '~/stores/workspace'

const props = defineProps<{
    client?: Client | null
}>()

const emit = defineEmits<{
    saved: [id: string]
    cancel: []
}>()

const store = useWorkspaceStore()
const name = ref(props.client?.name || '')
const phone = ref(props.client?.phone || '')
const note = ref(props.client?.note || '')
const error = ref('')

function submit() {
    error.value = ''
    const saved = store.saveClient({
        id: props.client?.id,
        name: name.value,
        phone: phone.value,
        note: note.value,
    })
    if (!saved) {
        error.value = 'Укажите имя клиента'
        return
    }
    emit('saved', saved.id)
}
</script>

<template>
    <form @submit.prevent="submit">
        <UiField label="Имя" :error="error">
            <input v-model="name" class="ui-field__control" type="text" required autocomplete="name">
        </UiField>
        <UiField label="Телефон">
            <input v-model="phone" class="ui-field__control" type="tel" autocomplete="tel">
        </UiField>
        <UiField label="Заметка" hint="Материалы, предпочтения, договорённости">
            <textarea v-model="note" class="ui-field__control" rows="3" />
        </UiField>
        <div class="ui-modal__actions">
            <UiButton type="button" variant="ghost" @click="emit('cancel')">Отмена</UiButton>
            <UiButton type="submit">{{ client ? 'Сохранить' : 'Добавить' }}</UiButton>
        </div>
    </form>
</template>
