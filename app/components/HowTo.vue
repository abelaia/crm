<script setup lang="ts">
const settings = useSettingsStore()
const ui = useUiStore()
const steps = [
    {n: '1', title: 'Клиент', text: 'Имя и телефон. Если человек уже был — найдите его в поиске, не заводите второго.'},
    {n: '2', title: 'Заказ или смета', text: 'Что делаем, сумма, срок. Смету можно посчитать отдельно и сразу сделать из неё заказ.'},
    {n: '3', title: 'Доска', text: 'Новые → в работе → ожидание (кожа, клиент) → готово. Карточку можно перетащить.'},
    {n: '4', title: 'Касса', text: 'Предоплата — приход к заказу. Кожа и нитки — расход. Так видно долг и остаток.'},
]
</script>

<template>
    <section v-if="!settings.guideDismissed" class="howto" style="padding-bottom: 20px">
        <header>
            <h2>Первые шаги</h2>
            <button type="button" @click="settings.dismissGuide()">Скрыть</button>
        </header>
        <ol>
            <li v-for="step in steps" :key="step.n">
                <span>{{ step.n }}</span>
                <div>
                    <strong>{{ step.title }}</strong>
                    <p>{{ step.text }}</p>
                </div>
            </li>
        </ol>
        <div class="howto__go">
            <button type="button" @click="ui.openClient()">Записать клиента</button>
            <button type="button" @click="ui.openJob()">Создать заказ</button>
        </div>
    </section>
</template>

<style lang="scss">
.howto {
    header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 16px;

        h2 { font-size: 21px; font-weight: 600; letter-spacing: -0.035em; }
        button { font-size: 13px; color: var(--color-muted); }
    }

    ol {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    li {
        display: flex;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 16px;
        background: var(--color-ground);
    }

    li span {
        flex: none;
        width: 28px;
        height: 28px;
        display: grid;
        place-items: center;
        border-radius: 9px;
        background: var(--color-accent-mist);
        color: var(--color-accent);
        font-size: 13px;
        font-weight: 700;
    }

    strong { display: block; font-size: 15px; margin-bottom: 4px; }
    p { margin: 0; color: var(--color-muted); font-size: 13px; line-height: 1.4; }

    &__go {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;

        button {
            height: 40px;
            padding: 0 14px;
            border-radius: 12px;
            background: var(--color-accent-mist);
            color: var(--color-accent);
            font-weight: 560;
            font-size: 14px;
        }
    }

    @media (max-width: 760px) {
        padding: 16px;
        border-radius: 17px;
        ol { grid-template-columns: 1fr; }
        header h2 { font-size: 17px; }
    }
}
</style>