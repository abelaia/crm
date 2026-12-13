<script setup lang="ts">
import {JOB_STATUSES, type JobStatus} from '@/constants/jobs'
import {todayIso} from '@/utils/id'
import type {Job} from '~/stores/workspace'

const props = defineProps<{
    job?: Job | null
    prefill?: Partial<Job> | null
}>()

const emit = defineEmits<{
    saved: [id: string]
    cancel: []
}>()

const store = useWorkspaceStore()
const title = ref(props.job?.title || props.prefill?.title || '')
const clientId = ref(props.job?.clientId || props.prefill?.clientId || store.clients[0]?.id || '')
const status = ref<JobStatus>(props.job?.status || props.prefill?.status || 'new')
const amount = ref(String(props.job?.amount ?? props.prefill?.amount ?? ''))
const due = ref(props.job?.due || props.prefill?.due || todayIso())
const materials = ref(props.job?.materials || props.prefill?.materials || '')
const error = ref('')

function submit() {
    error.value = ''
    if (!clientId.value) {
        error.value = 'Сначала добавьте клиента'
        return
    }
    const saved = store.saveJob({
        id: props.job?.id,
        title: title.value,
        clientId: clientId.value,
        status: status.value,
        amount: Number(amount.value) || 0,
        due: due.value,
        materials: materials.value,
        estimate: props.job?.id ? undefined : props.prefill?.estimate,
    })
    if (!saved) {
        error.value = 'Укажите название и клиента'
        return
    }
    emit('saved', saved.id)
}
</script>

<template>
    <form @submit.prevent="submit">
        <UiField label="Что делаем" :error="error">
            <input v-model="title" class="ui-field__control" type="text" required placeholder="Например, перетяжка сидений">
        </UiField>
        <UiField label="Клиент">
            <select v-model="clientId" class="ui-field__control" required>
                <option disabled value="">Выберите клиента</option>
                <option v-for="client in store.clients" :key="client.id" :value="client.id">
                    {{ client.name }}
                </option>
            </select>
        </UiField>
        <UiField label="Статус">
            <select v-model="status" class="ui-field__control">
                <option v-for="item in JOB_STATUSES" :key="item.value" :value="item.value">
                    {{ item.label }}
                </option>
            </select>
        </UiField>
        <UiField label="Сумма, ₽">
            <input v-model="amount" class="ui-field__control" type="number" min="0" step="100">
        </UiField>
        <UiField label="Срок">
            <input v-model="due" class="ui-field__control" type="date">
        </UiField>
        <UiField label="Материалы / комментарий">
            <textarea v-model="materials" class="ui-field__control" rows="3" />
        </UiField>
        <div class="ui-modal__actions">
            <UiButton type="button" variant="ghost" @click="emit('cancel')">Отмена</UiButton>
            <UiButton type="submit">{{ job ? 'Сохранить' : 'Создать заказ' }}</UiButton>
        </div>
    </form>
</template>
