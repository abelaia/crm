<script setup lang="ts">
import {bodies, paints, parts, type VehicleVisual} from '@/utils/vehicleArt'
const props = defineProps<{value: VehicleVisual}>()
const uid = 'paint-' + useId()
const tint = computed(() => !props.value.part && props.value.color && props.value.color !== 'silver' && paints[props.value.color])
function curve(channel: number) {
    if (!tint.value) return '0 1'
    const c = parseInt(tint.value[1].slice(1 + channel * 2, 3 + channel * 2), 16) / 255
    return [0, .12, .21, .15 + c * .25, .10 + c * .55, .06 + c * .78, c, .30 + c * .7, 1].join(' ')
}
</script>

<template>
    <div class="vehicle-art">
        <svg v-if="tint" width="0" height="0" aria-hidden="true" style="position:absolute">
            <defs>
                <filter :id="uid" color-interpolation-filters="sRGB">
                    <feComponentTransfer>
                        <feFuncR type="table" :tableValues="curve(0)" />
                        <feFuncG type="table" :tableValues="curve(1)" />
                        <feFuncB type="table" :tableValues="curve(2)" />
                    </feComponentTransfer>
                </filter>
            </defs>
        </svg>
        <img v-if="value.part" :src="'/brand/vehicles/' + value.part + '.png'" :alt="parts[value.part]">
        <img v-else-if="value.body" :src="value.body === 'coupe' ? '/brand/coupe.png' : '/brand/vehicles/' + value.body + '.png'"
            :alt="bodies[value.body] + ' · ' + paints[value.color || 'silver'][0]" :style="{filter:tint ? 'url(#' + uid + ')' : undefined}">
    </div>
</template>

<style scoped>
.vehicle-art { height: 165px; width: 100%; min-width: 0; }
.vehicle-art img { width: 100%; height: 100%; object-fit: contain; }
</style>
