<script setup lang="ts">
import {shiftIso, todayIso} from '@/utils/id'

const ops = useOpsStore()
const store = useWorkspaceStore()
const name = ref('')
const source = ref('телефон')
const follow = ref('Повторная химчистка')

function add() {
    ops.state.leads.unshift({id: `ld_${Date.now()}`, name: name.value, source: source.value, status: 'new'})
    name.value = ''
}

function toOrder(id: string) {
    const lead = ops.state.leads.find(item => item.id === id)
    if (lead) lead.status = 'order'
}

function lose(id: string) {
    const lead = ops.state.leads.find(item => item.id === id)
    if (lead) {
        lead.status = 'lost'
        lead.reason = 'отказался'
    }
}

function plan(clientId: string) {
    ops.addFollowup({clientId, title: follow.value, due: shiftIso(30), channel: ops.state.mailingPaused ? 'none' : 'sms', optedOut: false})
}
</script>

<template>
    <div class="page-clients">
        <form class="page-clients__sheet" style="padding: 1rem; display: grid; gap: 0.5rem" @submit.prevent="add">
            <input v-model="name" class="ui-field__control" placeholder="Имя обращения">
            <input v-model="source" class="ui-field__control" placeholder="Источник">
            <UiButton type="submit">Записать обращение</UiButton>
        </form>
        <label><input v-model="ops.state.mailingPaused" type="checkbox"> Остановить рассылки</label>
        <ul class="page-clients__list">
            <li v-for="lead in ops.state.leads" :key="lead.id" class="page-clients__row">
                <span>{{ lead.name }} · {{ lead.source }} · {{ lead.status }}</span>
                <span>
                    <button type="button" @click="toOrder(lead.id)">В заказ</button>
                    <button type="button" @click="lose(lead.id)">Отказ</button>
                </span>
            </li>
        </ul>
        <h2>Отложенные услуги</h2>
        <select class="ui-field__control" @change="plan(($event.target as HTMLSelectElement).value)">
            <option value="">Напомнить клиенту через 30 дней</option>
            <option v-for="client in store.clients" :key="client.id" :value="client.id">{{ client.name }}</option>
        </select>
        <p v-for="row in ops.state.followups" :key="row.id">
            {{ row.title }} до {{ row.due }} · {{ row.optedOut ? 'отписался' : row.sent ? 'ушло' : 'ждёт' }}
        </p>
        <p class="page-clients__empty">Сегодня: {{ todayIso() }}. Отложенная услуга всплывёт в карточке клиента при следующем визите.</p>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/clients' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
