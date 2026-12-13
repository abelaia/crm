<script setup lang="ts">
import {NAV_LINKS} from '@/constants/navigation'
import {formatMoney} from '~/utils/format'

const examples = [
    {work: 'Полировка кузова', area: 'Детейлинг', time: '10:00', end: '14:30', price: 24000, paid: 10000, stage: 2},
    {work: 'Перетяжка руля', area: 'Автоателье', time: '14:30', end: '17:00', price: 14500, paid: 7000, stage: 1},
    {work: 'Замена колодок', area: 'Ремонт', time: '17:00', end: '18:30', price: 18500, paid: 0, stage: 0},
]
const selected = ref(0)
const job = computed(() => examples[selected.value]!)
const stages = ['Запись', 'Приёмка', 'В работе', 'Проверка', 'Выдача']
const showMoney = ref(false)
</script>

<template>
    <section id="preview" class="preview" aria-label="Интерактивный пример рабочего дня">
        <aside>
            <img src="/brand/rotor.png" alt="" width="29">
            <NuxtLink v-for="item in NAV_LINKS.slice(0, 7)" :key="item.to" :to="item.to" :aria-label="item.label" :title="item.label">
                <Glyph :name="item.icon" />
            </NuxtLink>
        </aside>
        <div class="preview-body">
            <div class="preview-top">
                <h2>Сегодня в мастерской</h2>
                <span>Демо</span>
                <NuxtLink to="/app/calendar"><Glyph name="date" />Календарь</NuxtLink>
            </div>
            <div class="preview-grid">
                <article aria-live="polite">
                    <div class="car-title">
                        <div><small>Заказ № {{ 1048 + selected }}</small><h3>Porsche 911 Carrera</h3></div>
                        <span>{{ stages[job.stage] }}</span>
                    </div>
                    <img src="/brand/coupe.png" alt="Серебристый Porsche 911">
                    <div class="car-note">{{ job.work }}<b>{{ formatMoney(job.price) }}</b></div>
                    <div class="car-due">Выдача<b>{{ job.end }}</b></div>
                    <ol>
                        <li v-for="(stage,i) in stages" :key="stage" :class="{reached: i <= job.stage}">{{ stage }}</li>
                    </ol>
                </article>
                <div class="agenda">
                    <div class="agenda-tabs">
                        <button :aria-pressed="!showMoney" @click="showMoney = false">Расписание</button>
                        <button :aria-pressed="showMoney" @click="showMoney = true">Оплаты</button>
                    </div>
                    <button v-for="(item,i) in examples" :key="item.work" :aria-pressed="selected === i"
                        class="appointment" @click="selected = i">
                        <time>{{ item.time }}</time>
                        <span>{{ item.work }}<small>{{ showMoney ? 'К оплате ' + formatMoney(item.price - item.paid) : item.area }}</small></span>
                        <Glyph name="next" />
                    </button>
                </div>
            </div>
        </div>
    </section>
</template>

<style lang="scss" scoped>
.preview {
    display: flex;
    text-align: left;
    margin: 0 auto;
    width: min(91%, 1100px);
    padding: 8px;
    background: #f5f5f8;
    border: 1px solid #dedde6;
    border-radius: 28px;
    box-shadow: 0 0 0 7px #ffffff90, 0 22px 65px #261d5d17;
    scroll-margin: 75px;
}
aside {
    display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 17px 10px 0 3px;
    img { margin-bottom: 10px; }
    a { border-radius: 11px; padding: 10px; color: #70717c; }
    a:first-of-type, a:hover { color: #6137fd; background: white; }
}
.preview-body { flex: 1; min-width: 0; background: white; border-radius: 21px; padding: 24px; }
.preview-top {
    display: flex; align-items: center; gap: 12px; margin-bottom: 20px;
    h2 { font-size: clamp(20px, 2.2vw, 30px); letter-spacing: -.055em; font-weight: 520; }
    span { color: #625e75; background: #f3f2f7; border-radius: 6px; padding: 3px 7px; font-size: 11px; }
    a { margin-left: auto; display: flex; gap: 7px; font-size: 13px; align-items: center; background: #6137fd; color: white; border-radius: 22px; padding: 9px 16px; }
    svg { width: 16px; }
}
.preview-grid { display: grid; grid-template-columns: 1.8fr 1fr; gap: 14px; }
article {
    position: relative; background: #f6f6f7; border-radius: 18px; min-height: 325px;
    padding: 18px 22px; isolation: isolate;
    img { position: absolute; width: 71%; height: 62%; object-fit: contain; top: 21%; left: 15%; z-index: -1; }
}
.car-title {
    display: flex; justify-content: space-between; align-items: start;
    small { color: #74717e; font-size: 12px; }
    h3 { font-size: 22px; font-weight: 550; letter-spacing: -.04em; }
    span { background: #d7fa87; color: #283704; border-radius: 20px; font-size: 12px; padding: 5px 12px; }
}
.car-note, .car-due {
    position: absolute; padding: 9px 13px; background: #ffffffef; border-radius: 11px; font-size: 11px;
    color: #686677; box-shadow: 0 6px 16px #2320320d;
    b { display: block; color: #17151e; font-weight: 570; font-size: 15px; }
}
.car-note { top: 37%; }
.car-due { right: 20px; top: 51%; }
ol {
    display: flex; justify-content: space-between; position: absolute; bottom: 17px; left: 22px; right: 22px;
    &::before { content: ''; position: absolute; top: 5px; inset-inline: 5%; border-top: 2px solid #dcdce1; }
    li { position: relative; color: #73717b; font-size: 12px; }
    li::before { content: ''; display: block; width: 11px; height: 11px; background: #c9c8d1; border-radius: 50%; margin: 0 auto 6px; }
    .reached { color: #5632da; }
    .reached::before { background: #6137fd; box-shadow: 0 0 0 3px #e6deff; }
}
.agenda {
    background: #f0edff; padding: 16px; border-radius: 18px;
    display: grid; gap: 8px; grid-template-rows: auto repeat(3,1fr);
}
.agenda-tabs {
    display: flex; gap: 6px; font-size: 13px; margin-bottom: 6px;
    button { padding: 7px 12px; border-radius: 30px; color: #56516f; }
    [aria-pressed=true] { color: white; background: #201e28; }
}
.appointment {
    display: flex; align-items: center; gap: 12px; text-align: left; font-size: 14px; padding: 12px;
    background: white; border: 1px solid transparent; border-radius: 12px; font-weight: 550;
    time { font-weight: 450; color: #655876; font-size: 13px; }
    span { padding-left: 10px; border-left: 3px solid #6137fd; }
    &:nth-child(3) span { border-color: #fa914c; }
    &:last-child span { border-color: #70bd9c; }
    small { display: block; font-size: 12px; color: #716f7a; font-weight: 400; }
    svg { margin-left: auto; width: 15px; }
    &:hover, &[aria-pressed=true] { border-color: #987bff; }
}
@media (max-width: 950px) {
    .preview-grid { grid-template-columns: 1fr; }
    aside { display: none; }
    .preview-body { padding: 14px; }
}
@media (max-width: 580px) {
    .preview { width: 94%; padding: 4px; border-radius: 20px; }
    .preview-body { padding: 10px; }
    .preview-top { margin: 5px 2px 13px; gap: 6px; h2 { font-size: 18px; } a { display: none; } }
    article { padding: 12px; min-height: 255px; img { width: 86%; left: 7%; } }
    .car-title h3 { font-size: 16px; }
    .car-note { left: 7px; }
    .car-title span { font-size: 10px; padding: 4px 7px; }
    .car-note, .car-due { font-size: 9px; padding: 6px; b { font-size: 12px; } }
    .car-due { right: 9px; top: 58%; }
    .car-note { top: 29%; }
    ol { inset-inline: 10px; bottom: 10px; li { font-size: 10px; } }
    .agenda { padding: 10px; }
}
</style>
