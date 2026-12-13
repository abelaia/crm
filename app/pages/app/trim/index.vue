<script setup lang="ts">
const leather = ref('#1a1a1a')
const stitch = ref('#c1fa63')
const grain = ref(0.4)
</script>

<template>
    <div class="page-clients">
        <p class="page-clients__empty">Экранный цвет отличается от партии на складе. Сначала один элемент — сиденье. Для слабых устройств остаётся плоская схема.</p>
        <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: start">
            <div class="seat3d" :style="{['--leather' as string]: leather, ['--stitch' as string]: stitch, ['--grain' as string]: grain}">
                <div class="seat3d__body">
                    <span class="seat3d__stitch" />
                </div>
            </div>
            <form style="display: grid; gap: 0.5rem">
                <label>Кожа <input v-model="leather" type="color"></label>
                <label>Строчка <input v-model="stitch" type="color"></label>
                <label>Фактура <input v-model.number="grain" type="range" min="0" max="1" step="0.05"></label>
                <NuxtLink to="/app/stock">К доступным образцам</NuxtLink>
                <NuxtLink to="/app/orders">К плоской схеме заказа</NuxtLink>
            </form>
        </div>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/clients' as *;
.seat3d {
    width: 220px;
    height: 260px;
    perspective: 600px;
    &__body {
        width: 100%;
        height: 100%;
        border-radius: 28px 28px 40px 40px;
        background:
            radial-gradient(circle at 30% 20%, rgba(255,255,255, calc(var(--grain) * 0.25)), transparent 40%),
            var(--leather);
        transform: rotateX(18deg) rotateY(-18deg);
        box-shadow: 12px 18px 30px #0008;
        position: relative;
    }
    &__stitch {
        position: absolute;
        inset: 18% 22%;
        border: 2px dashed var(--stitch);
        border-radius: 16px;
    }
}
</style>
