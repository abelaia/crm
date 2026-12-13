<script setup lang="ts">
const session = useSessionStore()
const toast = useToastStore()
const email = ref('')
const password = ref('')
const name = ref('')
const shop = ref('')
const mode = ref<'login' | 'register'>('login')
const error = ref('')

async function submit() {
    error.value = ''
    try {
        if (mode.value === 'register') {
            await session.register({email: email.value, password: password.value, name: name.value, shop: shop.value})
            toast.push('Мастерская на сервере создана')
        }
        else {
            await session.login({email: email.value, password: password.value})
            toast.push('Вы вошли')
        }
    }
    catch {
        error.value = 'Не удалось войти. Проверьте почту и пароль не короче 8 символов.'
    }
}
</script>

<template>
    <div class="settings-page">
        <section class="settings-page__card">
            <h2 class="settings-page__title">Сервер и сотрудники</h2>
            <p class="settings-page__lead">
                Локальный кабинет в браузере остаётся. Сервер нужен, чтобы два устройства видели одни заказы и чужая мастерская не читала ваши id.
            </p>
            <template v-if="session.online">
                <p>{{ session.user?.name }} · {{ session.user?.email }}</p>
                <p>{{ session.workshop?.name }} · роль {{ session.role }}</p>
                <UiButton variant="ghost" @click="session.logout()">Выйти</UiButton>
            </template>
            <form v-else @submit.prevent="submit">
                <p v-if="error">{{ error }}</p>
                <UiField v-if="mode === 'register'" label="Имя">
                    <input v-model="name" class="ui-field__control">
                </UiField>
                <UiField v-if="mode === 'register'" label="Мастерская">
                    <input v-model="shop" class="ui-field__control">
                </UiField>
                <UiField label="Почта">
                    <input v-model="email" class="ui-field__control" type="email" required>
                </UiField>
                <UiField label="Пароль">
                    <input v-model="password" class="ui-field__control" type="password" minlength="8" required>
                </UiField>
                <div class="settings-page__row">
                    <UiButton type="submit">{{ mode === 'register' ? 'Создать мастерскую' : 'Войти' }}</UiButton>
                    <UiButton type="button" variant="ghost" @click="mode = mode === 'login' ? 'register' : 'login'">
                        {{ mode === 'login' ? 'Нет аккаунта' : 'Уже есть вход' }}
                    </UiButton>
                </div>
            </form>
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/settings' as *;
@use '@/assets/styles/components/ui-field' as *;
</style>
