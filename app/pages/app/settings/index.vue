<script setup lang="ts">
import {BRAND} from '@/constants/brand'

const workspaceName = ref('Мастерская')
const saved = ref(false)

function save() {
    saved.value = true
    window.setTimeout(() => {
        saved.value = false
    }, 1600)
}
</script>

<template>
    <div class="settings-page">
        <section class="settings-page__card">
            <h2 class="settings-page__title">Мастерская</h2>
            <p class="settings-page__lead">Название видно в шапке и на печатных листах.</p>
            <UiField label="Название">
                <input v-model="workspaceName" class="ui-field__control" type="text">
            </UiField>
            <div class="settings-page__row">
                <UiButton @click="save">Сохранить</UiButton>
                <span v-if="saved" class="settings-page__ok">Сохранено локально</span>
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
