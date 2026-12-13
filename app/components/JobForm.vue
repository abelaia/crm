<script setup lang="ts">
import {bodies, cleanVisual, jobVisual, type VehicleVisual} from '@/utils/vehicleArt'
import {JOB_STATUSES, type JobStatus} from '@/constants/jobs'
import {PROCESS_KINDS, type ProcessKind} from '@/constants/process'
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
const fleet = useFleetStore()
const title = ref(props.job?.title || props.prefill?.title || '')
const clientId = ref(props.job?.clientId || props.prefill?.clientId || '')
const clientPicker = useTemplateRef('clientPicker')
const vehicleId = ref(props.job?.vehicleId || props.prefill?.vehicleId || '')
const initial = props.job || props.prefill
const savedVisual = initial?.visual
const visual = ref<VehicleVisual>({...savedVisual})
if (!fleet.getVehicle(vehicleId.value)) {
    vehicleId.value = savedVisual?.part ? 'part' : savedVisual ? 'new' : ''
}
const selected = computed(() => fleet.getVehicle(vehicleId.value))
watch(clientId, () => {
    vehicleId.value = ''
    visual.value = {}
})
function changeMode() {
    const suggested = jobVisual({title:title.value})
    visual.value = vehicleId.value === 'part' ? {part: suggested && 'part' in suggested ? suggested.part : 'wheel'} : {}
}
const processKind = ref<ProcessKind>(props.job?.processKind || props.prefill?.processKind || 'universal')
const status = ref<JobStatus>(props.job?.status || props.prefill?.status || 'new')
const amount = ref(String(props.job?.amount ?? props.prefill?.amount ?? ''))
const due = ref(props.job?.due || props.prefill?.due || todayIso())
const materials = ref(props.job?.materials || props.prefill?.materials || '')
const error = ref('')

function submit() {
    error.value = ''
    if (!title.value.trim()) {
        error.value = 'Укажите название работы'
        return
    }
    const adding = vehicleId.value === 'new'
    const art = cleanVisual(selected.value || visual.value)
    if (adding && !art?.body) {
        error.value = 'Выберите тип кузова'
        return
    }
    const owner = clientPicker.value?.resolve()
    if (!owner) {
        error.value = 'Выберите клиента из списка или добавьте нового'
        return
    }
    let id = selected.value?.id
    if (adding && art?.body) {
        id = fleet.saveVehicle({
            clientId:owner, make:art.make || (art.model ? '' : bodies[art.body]), model:art.model || '',
            body:art.body, color:art.color, year:null, plate:'', vin:'', mileage:null, notes:'',
        })?.row.id
    }
    const saved = store.saveJob({
        id: props.job?.id,
        title: title.value,
        clientId: owner,
        status: status.value,
        amount: Number(amount.value) || 0,
        due: due.value,
        materials: materials.value,
        estimate: props.job?.id ? undefined : props.prefill?.estimate,
        vehicleId: id || null,
        visual: art || (savedVisual !== undefined ? null : undefined),
        processKind: processKind.value,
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
        <JobClient ref="clientPicker" v-model="clientId" />
        <UiField label="Автомобиль или деталь">
            <select v-model="vehicleId" @change="changeMode" class="ui-field__control">
                <option value="">Без машины</option>
                <option value="new">+ Новый автомобиль</option>
                <option value="part">Отдельная деталь</option>
                <option v-for="car in fleet.vehiclesForClient(clientId)" :key="car.id" :value="car.id">
                    {{ car.make }} {{ car.model }} {{ car.plate }}
                </option>
            </select>
        </UiField>
        <VehiclePicker v-if="vehicleId === 'new' || vehicleId === 'part'" v-model="visual" :part-only="vehicleId === 'part'" />
        <VehicleArt v-else-if="selected && cleanVisual(selected)?.body" :value="cleanVisual(selected)!" />
        <UiField label="Направление">
            <select v-model="processKind" class="ui-field__control">
                <option v-for="item in PROCESS_KINDS" :key="item.value" :value="item.value">{{ item.label }}</option>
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
