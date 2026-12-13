<script setup lang="ts">
import {modelList, modelsFor, inferBody, paints, parts, type VehicleVisual} from '@/utils/vehicleArt'
const car = defineModel<VehicleVisual>({required:true})
defineProps<{partOnly?:boolean}>()
const uid = useId()
const models = computed(() => modelsFor(car.value.make))
function suggest() {
    car.value.body = inferBody(car.value) || car.value.body
}
</script>

<template>
    <div class="picker">
        <div v-if="partOnly" class="parts">
            <button v-for="(label,id) in parts" :key="id" type="button" :aria-pressed="car.part === id" @click="car.part = id">
                <VehicleArt aria-hidden="true" :value="{part:id}" style="height:54px" />
                {{ label }}
            </button>
        </div>
        <template v-else>
            <div class="model">
                <input v-model="car.make" placeholder="Марка" aria-label="Марка" maxlength="40" class="ui-field__control" :list="uid+'makes'" @input="suggest">
                <datalist :id="uid+'makes'"><option v-for="brand in Object.keys(modelList)" :key="brand" :value="brand" /></datalist>
                <input v-model="car.model" placeholder="Модель" aria-label="Модель" maxlength="40" class="ui-field__control" :list="uid+'models'" @input="suggest">
                <datalist :id="uid+'models'"><option v-for="model in Object.keys(models)" :key="model" :value="model" /></datalist>
            </div>
            <BodyChoices v-model="car.body" />
            <VehicleArt v-if="car.body" :value="car" style="height:120px" />
            <div class="colors" role="group" aria-label="Цвет кузова">
                <button v-for="([name,hex],id) in paints" :key="id" type="button" :title="name" :aria-label="name"
                    :aria-pressed="(car.color || 'silver') === id" :style="{'--swatch':hex}" @click="car.color = id" />
                <small>{{ paints[car.color || 'silver'][0] }}</small>
            </div>
        </template>
    </div>
</template>

<style scoped>
.picker { display:grid; gap:12px; margin:0 0 16px; min-width:0 }
.model,.parts { display:grid; gap:6px; grid-template-columns:repeat(2,minmax(0,1fr)) }
.model input { width:100%; min-width:0 }
.parts { grid-template-columns:repeat(auto-fit,minmax(88px,1fr)) }
button { cursor:pointer; color:inherit; border:1px solid transparent }
.parts button { font:inherit; font-size:12px; padding:8px 4px; background:var(--color-ground); border-radius:12px }
.parts button[aria-pressed=true],.parts button:hover { color:var(--color-accent); border-color:currentColor }
.colors { display:flex; gap:4px; align-items:center; flex-wrap:wrap }
.colors button { background:var(--swatch); border:3px solid var(--color-ground); border-radius:50%; width:30px; height:30px; box-shadow:inset 0 0 0 1px #0002 }
.colors button[aria-pressed=true],.colors button:hover { outline:2px solid var(--color-accent) }
small { margin-left:6px; color:var(--color-muted) }
</style>
