<script setup lang="ts">
import {BRAND} from '@/constants/brand'

const settings = useSettingsStore()
const store = useWorkspaceStore()
const ui = useUiStore()
const toast = useToastStore()
const prefs = usePrefsStore()

const shopName = ref(settings.shopName)
const fileInput = ref<HTMLInputElement | null>(null)

watch(() => settings.shopName, (value) => {
    shopName.value = value
})

function saveShop() {
    settings.setShopName(shopName.value)
    toast.push('Название мастерской сохранено')
}

function downloadBackup() {
    const blob = new Blob([store.exportBackup()], {type: 'application/json'})
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `rotor-backup-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    toast.push('Резервная копия скачана')
}

function pickImport() {
    fileInput.value?.click()
}

async function onImportFile(event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    try {
        const text = await file.text()
        store.importBackup(text)
        toast.push('Данные восстановлены из файла')
    }
    catch (error) {
        const code = error instanceof Error ? error.message : ''
        const message = code === 'too_large'
            ? 'Файл слишком большой'
            : code === 'too_many_rows'
                ? 'Слишком много записей в файле'
                : 'Не удалось прочитать файл — проверьте формат JSON'
        toast.push(message, 'warn')
    }
}

async function startOwn() {
    const ok = await ui.askConfirm({
        title: 'Начать свой кабинет',
        message: 'Пример и все текущие записи будут удалены. Останется пустое рабочее место.',
        confirmLabel: 'Начать',
        danger: true,
    })
    if (!ok) return
    store.startLive(shopName.value)
    toast.push('Кабинет пустой — можно записывать своих клиентов')
}

async function loadExample() {
    const ok = await ui.askConfirm({
        title: 'Загрузить пример',
        message: 'Текущие клиенты, заказы и касса заменятся учебными данными.',
        confirmLabel: 'Загрузить',
        danger: true,
    })
    if (!ok) return
    store.resetDemo()
    toast.push('Открыт учебный пример')
}

async function resetDemo() {
    const ok = await ui.askConfirm({
        title: 'Сбросить демо',
        message: 'Все клиенты, заказы и касса заменятся на свежий пример. Свои данные исчезнут.',
        confirmLabel: 'Сбросить',
        danger: true,
    })
    if (!ok) return
    store.resetDemo()
    toast.push('Демо-данные обновлены')
}

</script>

<template>
    <div class="settings-page">
        <section v-if="store.loadError" class="settings-page__card">
            <h2 class="settings-page__title">База не прочитана</h2>
            <p class="settings-page__lead">{{ store.loadError }}</p>
        </section>

        <section class="settings-page__card">
            <h2 class="settings-page__title">Сотрудники и сервер</h2>
            <p class="settings-page__lead">
                Вход создаёт мастерскую на сервере (PGlite на этом компьютере или Postgres по DATABASE_URL). Демо и живой кабинет в браузере не смешиваются автоматически.
            </p>
            <NuxtLink to="/app/account" class="page-detail__back">Открыть вход</NuxtLink>
        </section>

        <section class="settings-page__card">
            <h2 class="settings-page__title">Кабинет</h2>
            <p class="settings-page__lead">
                <template v-if="settings.workspaceMode === 'demo'">
                    Сейчас открыт учебный пример. Для реальной работы начните пустой кабинет — записи не смешаются с демо.
                </template>
                <template v-else>
                    Это живой кабинет: клиенты, заказы и касса остаются в этом браузере. Пример можно открыть отдельно, свои данные при этом сотрутся.
                </template>
            </p>
            <div class="settings-page__row settings-page__row_wrap">
                <UiButton v-if="settings.workspaceMode !== 'live'" @click="startOwn">Начать свой кабинет</UiButton>
                <UiButton variant="ghost" @click="loadExample">Загрузить пример</UiButton>
                <UiButton variant="ghost" @click="settings.showGuide()">Показать подсказку</UiButton>
            </div>
        </section>

        <section class="settings-page__card">
            <h2 class="settings-page__title">Экраны мастерской</h2>
            <p class="settings-page__lead">
                <NuxtLink to="/floor">Открыть экран цеха</NuxtLink>.
            </p>
            <UiField label="Пин выхода из показа клиенту">
                <input v-model="prefs.state.showPin" class="ui-field__control" type="password" inputmode="numeric">
            </UiField>
        </section>

        <section class="settings-page__card">
            <h2 class="settings-page__title">Мастерская</h2>
            <p class="settings-page__lead">Название видно в шапке и на печатных листах.</p>
            <UiField label="Название">
                <input v-model="shopName" class="ui-field__control" type="text">
            </UiField>
            <div class="settings-page__row">
                <UiButton @click="saveShop">Сохранить</UiButton>
            </div>
        </section>

        <section class="settings-page__card">
            <h2 class="settings-page__title">Данные</h2>
            <p class="settings-page__lead">
                Всё хранится в браузере. Экспорт пригодится перед сменой компьютера или очисткой кэша.
            </p>
            <div class="settings-page__row settings-page__row_wrap">
                <UiButton variant="ghost" @click="downloadBackup">Скачать JSON</UiButton>
                <UiButton variant="ghost" @click="pickImport">Загрузить JSON</UiButton>
                <input
                    ref="fileInput"
                    class="sr-only"
                    type="file"
                    accept="application/json,.json"
                    @change="onImportFile"
                >
                <UiButton variant="quiet" @click="resetDemo">Сбросить к демо</UiButton>
            </div>
        </section>

        <section class="settings-page__card">
            <h2 class="settings-page__title">Команда</h2>
            <p class="settings-page__lead">
                Мультипользовательский режим появится с подключением базы. Пока — одно локальное рабочее место.
            </p>
            <ul class="settings-page__list">
                <li>Владелец · вы</li>
                <li class="settings-page__muted">Приглашения — скоро</li>
            </ul>
        </section>

        <section class="settings-page__card">
            <h2 class="settings-page__title">О продукте</h2>
            <p class="settings-page__lead">{{ BRAND.description }}</p>
            <NuxtLink to="/" class="settings-page__link">К лендингу</NuxtLink>
        </section>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/settings' as *;
</style>