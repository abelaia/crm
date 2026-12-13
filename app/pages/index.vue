<script setup lang="ts">
definePageMeta({layout: 'marketing'})
useSeoMeta({
    title: 'Ротор — CRM для автомастерских',
    description: 'Планируйте запись, собирайте сметы и следите за оплатами в автоателье, детейлинге и автосервисе.',
})
const services = [
    {name: 'Обзор', image: 'car', title: 'Планируйте смену', text: 'Посмотрите, когда свободны мастер и бокс. Выберите время и запишите клиента.', action: 'Открыть календарь', to: '/app/calendar'},
    {name: 'Автоателье', image: 'stitch', title: 'Рассчитайте стоимость перетяжки', text: 'Укажите расход кожи, стоимость фурнитуры и пошива. Перенесите смету в заказ.', action: 'Составить смету', to: '/app/estimate'},
    {name: 'Детейлинг', image: 'polish', title: 'Вспомните прошлый визит', text: 'Откройте историю автомобиля и проверьте, когда клиент приезжал на полировку и какое покрытие выбрал.', action: 'Открыть автомобили', to: '/app/cars'},
    {name: 'Ремонт', image: 'repair', title: 'Следите за сроками ремонта', text: 'На доске видно, какие машины ждут запчастей и какие заказы готовы к выдаче.', action: 'На доску заказов', to: '/app/orders'},
]
const index = ref(0)
const slide = computed(() => services[index.value]!)
function step(delta: number) {
    index.value = (index.value + delta + services.length) % services.length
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
                <a href="#preview">Как работает</a>
                <a href="#directions">Для кого</a>
                <a href="#faq">Вопросы</a>
            </nav>
            <NuxtLink to="/app" class="entry">Войти в кабинет <Glyph name="up" /></NuxtLink>
        </header>
        <div class="intro">
            <h1>Вся мастерская<br>в одной CRM</h1>
            <p>Планируйте загрузку боксов, ведите заказы и следите за оплатами в автоателье, детейлинге и автосервисе.</p>
            <div class="intro-actions">
                <NuxtLink class="cta" to="/app">Начать работу <Glyph name="arrow" /></NuxtLink>
                <a href="#preview"><Glyph name="today" /> Смотреть пример</a>
            </div>
        </div>
        <OrderPreview />
        <section id="directions" @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
            <h2>Как работает ваша мастерская?</h2>
            <div class="selector">
                <button v-for="(item,i) in services" :key="item.name" :aria-pressed="index === i" @click="index = i">{{ item.name }}</button>
            </div>
            <div class="industry" @touchstart.passive="start = $event.touches[0]?.clientX ?? 0" @touchend.passive="swipe">
                <img :src="'/brand/' + slide.image + '.jpg'" loading="lazy" alt="">
                <div aria-live="polite">
                    <h3>{{ slide.title }}</h3>
                    <p>{{ slide.text }}</p>
                    <NuxtLink :to="slide.to">{{ slide.action }} <Glyph name="arrow" /></NuxtLink>
                </div>
                <div class="arrows">
                    <button aria-label="Предыдущий слайд" @click="step(-1)"><Glyph name="back" /></button>
                    <button aria-label="Следующий слайд" @click="step(1)"><Glyph name="next" /></button>
                </div>
            </div>
        </section>
        <section id="faq">
            <h2>Частые вопросы</h2>
            <div>
                <details><summary>Как попробовать Ротор?</summary>
                    <p>При первом входе выберите пример с готовыми заказами или начните с пустого кабинета. Пример можно убрать в настройках.</p>
                </details>
                <details><summary>Где хранятся записи?</summary>
                    <p>По умолчанию записи остаются в текущем браузере. Перед сменой устройства сохраните резервную копию в настройках.</p>
                </details>
                <details><summary>Можно ли оформить заказ без машины?</summary>
                    <p>Да. Выберите клиента и укажите работу, например ремонт отдельного сиденья. Автомобиль можно не добавлять.</p>
                </details>
            </div>
        </section>
        <footer>
            <div class="foot-brand">
                <BrandMark />
                <p>CRM для автоателье, детейлинга и автосервисов</p>
            </div>
            <div class="foot-links">
                <a href="#preview">Как работает</a>
                <a href="#directions">Для кого</a>
                <a href="#faq">Частые вопросы</a>
            </div>
            <NuxtLink class="entry" to="/app">Открыть кабинет <Glyph name="up" /></NuxtLink>
            <div class="foot-base">
                <span>© {{ new Date().getFullYear() }} Ротор</span>
                <span>Данные хранятся в этом браузере. <NuxtLink to="/app/settings">Настройки и резервные копии</NuxtLink></span>
            </div>
        </footer>
    </main>
</template>

<style lang="scss">
@use '@/assets/styles/pages/landing';
</style>
