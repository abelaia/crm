<script setup lang="ts">
import {JOB_STATUS_LABELS} from '@/constants/jobs'
import {formatDay, formatMoney} from '~/utils/format'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceStore()
const ui = useUiStore()
const toast = useToastStore()

const clientId = computed(() => String(route.params.id))
const client = computed(() => store.getClient(clientId.value))
const jobs = computed(() => store.jobsForClient(clientId.value))
const money = computed(() => store.moneyForClient(clientId.value))
const stats = computed(() => store.clientStats(clientId.value))

async function remove() {
    if (!client.value) return
    const ok = await ui.askConfirm({
        title: 'Удалить клиента',
        message: 'Карточка клиента исчезнет. Удаление невозможно, пока есть заказы.',
        confirmLabel: 'Удалить',
        danger: true,
    })
    if (!ok) return
    const removed = store.removeClient(client.value.id)
    if (!removed) {
        toast.push('Сначала закройте или удалите заказы клиента', 'warn')
        return
    }
    toast.push('Клиент удалён', 'neutral')
    router.push('/app/clients')
}
</script>

<template>
    <div v-if="client" class="page-detail">
        <div class="page-detail__nav">
            <NuxtLink to="/app/clients" class="page-detail__back">Ко всем клиентам</NuxtLink>
            <div class="page-detail__actions">
                <UiButton variant="ghost" @click="ui.openClient(client)">Редактировать</UiButton>
                <UiButton variant="quiet" @click="ui.openJob(null, {clientId: client.id})">Новый заказ</UiButton>
                <UiButton variant="quiet" @click="ui.openMoney(null)">Запись в кассе</UiButton>
                <UiButton variant="ghost" @click="remove">Удалить</UiButton>
            </div>
        </div>

        <section class="page-detail__hero">
            <h2 class="page-detail__title">{{ client.name }}</h2>
            <p class="page-detail__lead">{{ client.note || 'Без заметок' }}</p>
            <div class="page-detail__meta">
                <span>{{ client.phone || 'Телефон не указан' }}</span>
                <button
                    v-if="client.phone"
                    type="button"
                    class="page-detail__back"
                    @click="navigator.clipboard.writeText(client.phone)"
                >Копировать телефон</button>
                <span>Заказов: {{ stats.jobsCount }}</span>
                <span>Открытых: {{ stats.openCount }}</span>
                <span>Получено: {{ formatMoney(stats.paidIn) }}</span>
            </div>
        </section>

        <p v-for="row in useOpsStore().state.followups.filter(item => item.clientId === client.id)" :key="row.id" class="page-detail__lead">
            Отложено: {{ row.title }} до {{ row.due }}
        </p>
        <div class="page-detail__grid">
            <section class="page-detail__panel">
                <h3 class="page-detail__panel-title">История заказов</h3>
                <div v-if="jobs.length" class="page-detail__list">
                    <NuxtLink
                        v-for="job in jobs"
                        :key="job.id"
                        :to="`/app/orders/${job.id}`"
                        class="page-detail__row"
                    >
                        <div>
                            <p class="page-detail__row-title">{{ job.title }}</p>
                            <p class="page-detail__row-meta">
                                {{ JOB_STATUS_LABELS[job.status] }} · до {{ formatDay(job.due) }}
                            </p>
                        </div>
                        <span class="page-detail__amount">{{ formatMoney(job.amount) }}</span>
                    </NuxtLink>
                </div>
                <p v-else class="page-detail__empty">Заказов пока нет.</p>
            </section>

            <section class="page-detail__panel">
                <h3 class="page-detail__panel-title">Деньги</h3>
                <div v-if="money.length" class="page-detail__list">
                    <div v-for="row in money" :key="row.id" class="page-detail__row">
                        <div>
                            <p class="page-detail__row-title">{{ row.label }}</p>
                            <p class="page-detail__row-meta">{{ formatDay(row.at) }}</p>
                        </div>
                        <span class="page-detail__amount">
                            {{ row.kind === 'in' ? '+' : '−' }}{{ formatMoney(row.amount) }}
                        </span>
                    </div>
                </div>
                <p v-else class="page-detail__empty">Операций нет.</p>
            </section>
        </div>
    </div>
    <div v-else class="page-detail__missing">
        Клиент не найден.
        <div style="margin-top: 1rem">
            <NuxtLink to="/app/clients" class="page-detail__back">К списку</NuxtLink>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/detail' as *;
</style>