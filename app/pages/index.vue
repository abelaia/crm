<script setup lang="ts">
import {ASSET_SLOTS, BRAND} from '@/constants/brand'

definePageMeta({
    layout: 'marketing',
})

useSeoMeta({
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
})
</script>

<template>
    <div class="landing">
        <header class="landing__nav">
            <NuxtLink to="/" class="landing__brand">
                <BrandMark size="lg" />
                <img
                    class="landing__brand-word"
                    :src="ASSET_SLOTS.logoWord"
                    :alt="BRAND.name"
                    width="160"
                    height="48"
                >
            </NuxtLink>
            <div class="landing__nav-actions">
                <NuxtLink to="/app" class="landing__link">Войти</NuxtLink>
                <NuxtLink to="/app" class="landing__cta landing__cta_sm">Открыть рабочее место</NuxtLink>
            </div>
        </header>

        <section class="landing__hero">
            <div class="landing__hero-copy">
                <p class="landing__eyebrow">Для мастерских и сервиса</p>
                <h1 class="landing__title">{{ BRAND.name }}</h1>
                <p class="landing__lead">
                    Клиенты, заказы и касса в одном месте — без таблиц, чатов и потерянных листков.
                </p>
                <div class="landing__actions">
                    <NuxtLink to="/app" class="landing__cta">Начать бесплатно</NuxtLink>
                    <a href="#how" class="landing__ghost">Как это устроено</a>
                </div>
            </div>

            <GlassSlot
                class="landing__hero-art"
                :src="ASSET_SLOTS.heroBanner"
                alt="Рабочее место Наряд"
                label="Загрузка баннера…"
                aspect="5 / 4"
                rounded="xl"
            />
        </section>

        <section id="how" class="landing__section">
            <h2 class="landing__section-title">Одно рабочее место вместо пяти тетрадок</h2>
            <p class="landing__section-lead">
                Заявка → смета → заказ → деньги. Всё на виду, как в банковском приложении — только для вашей мастерской.
            </p>

            <div class="landing__features">
                <article class="landing__feature">
                    <GlassSlot
                        :src="ASSET_SLOTS.featureOrders"
                        alt="Заказы"
                        aspect="1 / 1"
                        rounded="lg"
                    />
                    <h3>Заказы по статусам</h3>
                    <p>От заявки до выдачи — доска без лишних колонок и «стадий ради стадий».</p>
                </article>
                <article class="landing__feature">
                    <GlassSlot
                        :src="ASSET_SLOTS.featureClients"
                        alt="Клиенты"
                        aspect="1 / 1"
                        rounded="lg"
                    />
                    <h3>Клиенты с историей</h3>
                    <p>Телефон, заметки и прошлые работы — чтобы не спрашивать одно и то же снова.</p>
                </article>
                <article class="landing__feature">
                    <GlassSlot
                        :src="ASSET_SLOTS.featureMoney"
                        alt="Касса"
                        aspect="1 / 1"
                        rounded="lg"
                    />
                    <h3>Касса без Excel</h3>
                    <p>Приходы, расходы и остаток — коротко и понятно в конце дня.</p>
                </article>
            </div>
        </section>

        <section class="landing__section landing__section_tight">
            <div class="landing__panel">
                <div>
                    <h2 class="landing__section-title">Готово к демо уже сейчас</h2>
                    <p class="landing__section-lead">
                        Локальные демо-данные. База и команда подключатся позже — интерфейс уже можно прощупать.
                    </p>
                </div>
                <NuxtLink to="/app" class="landing__cta">Открыть «Сегодня»</NuxtLink>
            </div>
        </section>

        <footer class="landing__foot">
            <span>{{ BRAND.name }}</span>
            <span class="landing__foot-muted">рабочее место для заказов</span>
        </footer>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/landing' as *;
</style>
