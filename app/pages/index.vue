<script setup lang="ts">
definePageMeta({layout: 'marketing'})
useSeoMeta({title: 'Наряд — CRM для автомастерских', description: 'Заказы, клиенты, сметы и касса для автоателье, детейлинга и ремонта.'})

const slides = [
    {
        name: 'Обзор', image: 'car', title: 'Вся мастерская\nна одном экране',
        text: 'Заказы, клиенты и деньги в одной CRM для автоателье, детейлинга и ремонта.',
        action: 'Открыть кабинет', to: '/app',
    },
    {
        name: 'Автоателье', image: 'stitch', title: 'Смета на\nперетяжку салона',
        text: 'Укажите расход кожи, стоимость фурнитуры и пошива. Перенесите расчёт в заказ.',
        action: 'Рассчитать смету', to: '/app/estimate',
    },
    {
        name: 'Детейлинг', image: 'polish', title: 'История ухода\nза автомобилем',
        text: 'Проверьте, когда клиент приезжал на полировку и какое покрытие выбрал в прошлый раз.',
        action: 'Открыть клиентов', to: '/app/clients',
    },
    {
        name: 'Ремонт', image: 'repair', title: 'Каждый ремонт\nпод контролем',
        text: 'Смотрите, какие заказы ждут запчастей и какие машины пора выдавать клиентам.',
        action: 'На доску заказов', to: '/app/orders',
    },
]
const features = [
    {icon: 'orders', title: 'Заказы', detail: 'Этапы работ и сроки выдачи'},
    {icon: 'clients', title: 'Клиенты', detail: 'Контакты и история визитов'},
    {icon: 'estimate', title: 'Смета', detail: 'Работы, материалы и скидки'},
    {icon: 'money', title: 'Касса', detail: 'Платежи, расходы и остаток'},
] as const
const index = ref(0)
const slide = computed(() => slides[index.value]!)
function step(delta: number) {
    index.value = (index.value + delta + slides.length) % slides.length
}
let start = 0
function swipe(event: TouchEvent) {
    const dx = (event.changedTouches[0]?.clientX ?? start) - start
    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1)
}
</script>

<template>
    <main class="landing">
        <header>
            <NuxtLink to="/"><BrandMark /></NuxtLink>
            <nav>
                <a href="#how">Возможности</a>
                <a href="#directions">Для кого</a>
                <a href="#faq">Вопросы</a>
            </nav>
            <NuxtLink to="/app" class="entry">Войти в кабинет <Glyph name="up" /></NuxtLink>
        </header>
        <section id="directions" class="showcase" aria-label="Решения для мастерских"
            @touchstart.passive="start = $event.touches[0]?.clientX ?? 0" @touchend.passive="swipe"
            @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
            <img v-for="(item, i) in slides" :key="item.image" :class="{visible: index === i}"
                :src="'/brand/' + item.image + '.jpg'" alt="" :fetchpriority="i ? 'low' : 'high'">
            <div class="showcase-copy" aria-live="polite">
                <h1>{{ slide.title }}</h1>
                <p>{{ slide.text }}</p>
                <NuxtLink class="cta" :to="slide.to">{{ slide.action }} <Glyph name="arrow" /></NuxtLink>
            </div>
            <div class="switcher">
                <button v-for="(item, i) in slides" :key="item.name" :aria-pressed="index === i"
                    @click="index = i">{{ item.name }}</button>
            </div>
            <div class="arrows">
                <button aria-label="Предыдущий слайд" @click="step(-1)"><Glyph name="back" /></button>
                <button aria-label="Следующий слайд" @click="step(1)"><Glyph name="next" /></button>
            </div>
        </section>

        <section id="how">
            <h2>Инструменты мастерской</h2>
            <div class="tools">
                <NuxtLink v-for="item in features" :key="item.icon" :to="'/app/' + item.icon">
                    <Glyph :name="item.icon" /><Glyph name="up" />
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.detail }}</p>
                </NuxtLink>
            </div>
        </section>
        <section id="faq">
            <h2>Частые вопросы</h2>
            <details><summary>Как начать работу?</summary>
                <p>Откройте кабинет. Можно сразу вести свою мастерскую или сначала посмотреть пример с чужими заказами — его потом убирают в настройках.</p>
            </details>
            <details><summary>Где хранятся данные?</summary>
                <p>В этом браузере на компьютере или телефоне. Регистрация не нужна. Перед сменой устройства скачайте копию в настройках.</p>
            </details>
            <details><summary>Можно ли работать с другими услугами?</summary>
                <p>Да. Вы сами указываете работы, сроки и материалы. Название мастерской и ссылки на поставщиков можно изменить в настройках.</p>
            </details>
        </section>
        <footer><BrandMark /><NuxtLink class="entry" to="/app">Открыть кабинет <Glyph name="arrow" /></NuxtLink></footer>
    </main>
</template>

<style lang="scss">
@use '@/assets/styles/pages/landing';
</style>
