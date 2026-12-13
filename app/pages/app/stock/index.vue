<script setup lang="ts">
import {formatMoney} from '~/utils/format'

const ops = useOpsStore()
const toast = useToastStore()
const store = useWorkspaceStore()
const needW = ref(65)
const needH = ref(45)
const jobId = ref('')

const fits = computed(() => ops.suggestRemnant(needW.value, needH.value))

function reserve(itemId: string) {
    const result = ops.moveStock({itemId, kind: 'reserve', qty: 1, jobId: jobId.value || undefined})
    toast.push(result.ok ? 'Резерв' : result.error === 'not_enough' ? 'Нет остатка' : 'Нельзя', result.ok ? 'good' : 'warn')
}

function writeoff(itemId: string) {
    if (!jobId.value) return
    const result = ops.moveStock({itemId, kind: 'writeoff', qty: 1, jobId: jobId.value})
    toast.push(result.ok ? 'Списано' : 'Повторное списание того же материала по заказу запрещено', result.ok ? 'good' : 'warn')
}

function release(itemId: string) {
    ops.moveStock({itemId, kind: 'release', qty: 1, jobId: jobId.value || undefined})
    toast.push('Резерв снят')
}
</script>

<template>
    <div class="page-clients">
        <p class="page-clients__empty">Обрезок {{ needW }}×{{ needH }} см: {{ fits.length ? fits.map(item => item.batch).join(', ') : 'нет подходящего' }}. Пригодность подтверждает мастер.</p>
        <div class="page-clients__toolbar">
            <select v-model="jobId" class="ui-field__control">
                <option value="">Заказ для резерва</option>
                <option v-for="job in store.jobs" :key="job.id" :value="job.id">{{ job.title }}</option>
            </select>
        </div>
        <ul class="page-clients__list">
            <li v-for="item in ops.state.items" :key="item.id" class="page-clients__row">
                <div>
                    <p class="page-clients__name">{{ item.title }}</p>
                    <p>{{ item.sku }} · {{ item.color }} · закуп {{ formatMoney(item.buy) }} · доступно {{ ops.available(item.id) }} {{ item.unit }}</p>
                </div>
                <div class="page-detail__actions">
                    <UiButton variant="ghost" @click="reserve(item.id)">Резерв</UiButton>
                    <UiButton variant="ghost" @click="writeoff(item.id)">Списать</UiButton>
                    <UiButton variant="ghost" @click="release(item.id)">Отмена резерва</UiButton>
                </div>
            </li>
        </ul>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/clients' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
