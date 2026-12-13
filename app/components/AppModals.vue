<script setup lang="ts">
const ui = useUiStore()
const router = useRouter()

const clientTitle = computed(() => (ui.editingClient ? 'Клиент' : 'Новый клиент'))
const jobTitle = computed(() => (ui.editingJob ? 'Заказ' : 'Новый заказ'))
const moneyTitle = computed(() => (ui.editingMoney ? 'Операция' : 'Движение денег'))

function onClientSaved(id: string) {
    ui.closeModal()
    router.push(`/app/clients/${id}`)
}

function onJobSaved(id: string) {
    ui.closeModal()
    router.push(`/app/orders/${id}`)
}

function onMoneySaved() {
    ui.closeModal()
}
</script>

<template>
    <UiModal
        v-if="ui.modal === 'client'"
        :title="clientTitle"
        @close="ui.closeModal()"
    >
        <ClientForm
            :client="ui.editingClient"
            @cancel="ui.closeModal()"
            @saved="onClientSaved"
        />
    </UiModal>

    <UiModal
        v-if="ui.modal === 'job'"
        :title="jobTitle"
        @close="ui.closeModal()"
    >
        <JobForm
            :key="ui.editingJob?.id || ui.jobPrefill?.title || 'job-new'"
            :job="ui.editingJob"
            :prefill="ui.jobPrefill"
            @cancel="ui.closeModal()"
            @saved="onJobSaved"
        />
    </UiModal>

    <UiModal
        v-if="ui.modal === 'money'"
        :title="moneyTitle"
        @close="ui.closeModal()"
    >
        <MoneyForm
            :key="ui.editingMoney?.id || ui.moneyJobId || 'money-new'"
            :row="ui.editingMoney"
            :default-job-id="ui.moneyJobId"
            @cancel="ui.closeModal()"
            @saved="onMoneySaved"
        />
    </UiModal>
</template>
