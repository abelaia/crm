<script setup lang="ts">
import {bodies, type BodyType} from '@/utils/vehicleArt'
const body = defineModel<BodyType>()
defineProps<{filter?: boolean}>()
const profiles = {
    sedan: 'M3 32V26Q4 20 26 19L41 10Q54 6 69 10L85 18L96 20L98 31Z M32 19L43 12L53 11V19Z M56 11L67 12L80 18L56 19Z',
    crossover: 'M3 31V21L9 18L24 16L38 6Q60 2 82 7L94 18L97 30Z M30 16L40 8L52 7V16Z M55 7L77 9L86 15L55 16Z',
    suv: 'M3 30V17L25 15L34 3H90L94 15H99V27H94V30Z M30 15L36 6H49V15Z M52 6H70V15H52Z M73 6H87L90 15H73Z',
    coupe: 'M2 32V27Q7 22 29 21Q54 2 79 19L96 23L98 32Z M36 21Q54 7 74 20Z',
    hatch: 'M8 32V24L12 20L26 18L41 8Q55 5 80 8L87 18L92 23V32Z M31 18L43 10H52V18Z M55 10H76L81 17L55 18Z',
    wagon: 'M2 32V24L8 21L25 19L40 9Q56 7 87 9L96 21L98 31Z M31 19L42 11H52V19Z M55 11H71V18H55Z M74 11H84L90 17L74 18Z',
    van: 'M3 32V22L10 19L28 4Q38 1 92 3L97 18V32Z M16 19L30 6H40V18Z M43 6H66V17H43Z M69 6H90L92 17H69Z',
    pickup: 'M2 30V16L24 14L34 4H62L65 15H98V30Z M29 14L36 7H46V14Z M49 7H60L61 14H49Z',
}
</script>

<template>
    <div class="body-choices" role="group" aria-label="Тип кузова">
        <button v-for="(label, id) in bodies" :key="id" type="button" :aria-pressed="body === id"
            @click="body = filter && body === id ? undefined : id">
            <svg viewBox="0 0 100 42" fill="currentColor" aria-hidden="true">
                <path :d="profiles[id]" fill-rule="evenodd" />
                <circle v-for="x in [22,77]" :key="x" :cx="x" cy="31" r="7.5" stroke="var(--color-ground)" stroke-width="2" />
            </svg>
            {{ label }}
        </button>
    </div>
</template>

<style scoped>
.body-choices { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px; container-type:inline-size }
button { border:1px solid transparent; background:var(--color-ground); border-radius:12px; color:inherit; font:inherit; font-size:12px; padding:8px 0; cursor:pointer }
button:hover, button[aria-pressed=true] { border-color:currentColor; color:var(--color-accent); background:color-mix(in srgb,currentColor 8%,transparent) }
svg { display:block; margin:0 auto 4px; width:68%; max-width:76px }
@container (max-width: 366px) { button { grid-column:span 2 } }
</style>
