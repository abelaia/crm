<script setup lang="ts">
import {formatDay} from '~/utils/format'

const store = useWorkspaceStore()
const ui = useUiStore()
const toast = useToastStore()
const prompt = ref('')
const reply = ref('')
const error = ref('')
const loading = ref(false)
const draft = ref<Record<string, unknown> | null>(null)
const draftMessage = ref('')
const configured = ref(false)

const context = computed(() => {
    const open = store.openJobs.slice(0, 8).map(job => `${job.title} (${job.clientName}, до ${formatDay(job.due)})`).join('; ')
    return `Открытые заказы: ${open || 'нет'}. Клиентов: ${store.clients.length}.`
})

onMounted(async () => {
    try {
        const data = await $fetch<{configured: boolean}>('/api/ai/status')
        configured.value = data.configured
    }
    catch {
        configured.value = false
    }
})

async function send() {
    error.value = ''
    loading.value = true
    draft.value = null
    draftMessage.value = ''
    try {
        const data = await $fetch<{reply: string; draftJob: Record<string, unknown> | null; draftMessage: string | null}>('/api/ai/chat', {
            method: 'POST',
            body: {prompt: prompt.value, context: context.value},
        })
        reply.value = data.reply
        draft.value = data.draftJob
        draftMessage.value = data.draftMessage || ''
    }
    catch (err) {
        error.value = (err as {statusMessage?: string})?.statusMessage === 'gigachat_not_configured'
            ? 'Нет ключа GigaChat. Добавьте GIGACHAT_AUTH_KEY в .env и перезапустите сервер.'
            : 'GigaChat сейчас не ответил. Черновик не записан.'
    }
    finally {
        loading.value = false
    }
}

function applyDraft() {
    if (!draft.value) return
    ui.openJob(null, {
        title: String(draft.value.title || prompt.value).slice(0, 160),
        amount: Number(draft.value.amount) || 0,
        due: String(draft.value.due || ''),
        materials: String(draft.value.materials || ''),
        status: 'new',
    })
    toast.push('Проверьте черновик заказа. Деньги сами не проводятся.')
}
</script>

<template>
    <div class="settings-page">
        <section class="settings-page__card">
            <h2 class="settings-page__title">GigaChat</h2>
            <p class="settings-page__lead">
                Ключ живёт только на сервере. Модель предлагает текст и черновик, но не проводит оплату, списание и рассылку.
                {{ configured ? 'Ключ найден.' : 'Ключа нет — ответы недоступны, локальный разбор фразы на «Сегодня» работает без API.' }}
            </p>
            <form @submit.prevent="send">
                <textarea v-model="prompt" class="ui-field__control" rows="4" placeholder="Сводка дня, сообщение клиенту, похожий заказ…" />
                <UiButton type="submit" :disabled="loading || !configured">Спросить</UiButton>
            </form>
            <p v-if="error">{{ error }}</p>
            <p v-if="reply">{{ reply }}</p>
            <UiButton v-if="draft" @click="applyDraft">Подставить черновик заказа</UiButton>
            <p v-if="draftMessage">Черновик сообщения: {{ draftMessage }}</p>
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/settings' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
