<script setup lang="ts">
import {formatMoney} from '~/utils/format'

definePageMeta({layout: 'show'})

const route = useRoute()
const store = useWorkspaceStore()
const prefs = usePrefsStore()
const ops = useOpsStore()
const pin = ref('')
const error = ref('')
const job = computed(() => store.getJob(String(route.params.id)))
const photos = computed(() => ops.state.photos.filter(item => item.jobId === job.value?.id && item.public))

function exit() {
    if (pin.value === prefs.state.showPin) {
        navigateTo(job.value ? `/app/orders/${job.value.id}` : '/app')
        return
    }
    error.value = 'Неверный пин'
}
</script>

<template>
    <main v-if="job" class="show">
        <h1>{{ job.title }}</h1>
        <p>Клиенту: сумма {{ formatMoney(job.amount) }}, внесено {{ formatMoney(store.paidForJob(job.id)) }}</p>
        <p>Закуп, маржа и зарплаты скрыты.</p>
        <img v-for="photo in photos" :key="photo.id" :src="photo.src" alt="" style="max-width: 16rem; border-radius: 12px">
        <form @submit.prevent="exit">
            <label>Выход в кабинет (пин)
                <input v-model="pin" type="password" inputmode="numeric" autocomplete="off">
            </label>
            <button type="submit">Выйти</button>
            <p>{{ error }}</p>
        </form>
    </main>
</template>
