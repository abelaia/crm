<script setup lang="ts">
import {todayIso} from '@/utils/id'
import type {MoneyRow} from '~/stores/workspace'

const props = defineProps<{
    row?: MoneyRow | null
    defaultJobId?: string | null
}>()

const emit = defineEmits<{
    saved: [id: string]
    cancel: []
}>()

const store = useWorkspaceStore()
const label = ref(props.row?.label || '')
const kind = ref<'in' | 'out'>(props.row?.kind || 'in')
const amount = ref(String(props.row?.amount || ''))
const at = ref(props.row?.at || todayIso())
const jobId = ref(props.row?.jobId || props.defaultJobId || '')
const error = ref('')
const remaining = computed(() => {
    if (!jobId.value) return null
    const job = store.getJob(jobId.value)
    if (!job) return null
    const editingThis = props.row?.id && props.row.jobId === job.id && props.row.kind === 'in'
    return store.jobDebt(job.id) + (editingThis ? props.row.amount : 0)
})

function submit() {
    error.value = ''
    const job = jobId.value ? store.getJob(jobId.value) : null
    const saved = store.saveMoney({
        id: props.row?.id,
        label: label.value,
        kind: kind.value,
        amount: Number(amount.value) || 0,
        at: at.value,
        jobId: jobId.value || undefined,
        clientId: job?.clientId,
    })
    if (!saved) {
        error.value = store.lastMoneyError || 'Укажите название и сумму'
        return
    }
    emit('saved', saved.id)
}
</script>

<template>
    <form @submit.prevent="submit">
        <UiField label="Описание" :error="error">
            <input v-model="label" class="ui-field__control" type="text" required placeholder="Предоплата, закупка кожи…">
        </UiField>
        <UiField label="Тип">
            <select v-model="kind" class="ui-field__control">
                <option value="in">Приход</option>
                <option value="out">Расход</option>
            </select>
        </UiField>
        <UiField label="Сумма, ₽">
            <input v-model="amount" class="ui-field__control" type="number" min="0" step="100" required>
        </UiField>
        <UiField label="Дата">
            <input v-model="at" class="ui-field__control" type="date">
        </UiField>
        <UiField
            label="Связать с заказом"
            :hint="remaining === null ? 'Необязательно' : `По заказу ещё к получению ${remaining} ₽. Больше внести нельзя.`"
        >
            <select v-model="jobId" class="ui-field__control">
                <option value="">Без заказа</option>
                <option v-for="job in store.jobs" :key="job.id" :value="job.id">
                    {{ job.title }} — {{ job.clientName }}
                </option>
            </select>
        </UiField>
        <div class="ui-modal__actions">
            <UiButton type="button" variant="ghost" @click="emit('cancel')">Отмена</UiButton>
            <UiButton type="submit">{{ row ? 'Сохранить' : 'Записать' }}</UiButton>
        </div>
    </form>
</template>
