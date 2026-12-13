<script setup lang="ts">
const paths = {
    cars: 'M3 11l3-7h12l3 7v8H3z M3 11h18 M6 15h2 M16 15h2 M5 19v2 M19 19v2',
    stock: 'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
    more: 'M4 12h1m6 0h1m6 0h1',
    moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z',
    sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M18.5 18.5L20 20M20 4l-1.5 1.5M5.5 18.5L4 20',
    spark: 'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3z M19 2v6 M16 5h6',
    today: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    orders: 'M8 5H5a1 1 0 0 0-1 1v15h16V6a1 1 0 0 0-1-1h-3 M8 3h8v4H8z M8 12h8 M8 16h5',
    clients: 'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M3 20v-1a7 5 0 0 1 14 0v1 M17 5q5 3 0 6 M19 15q3 1 3 5',
    money: 'M19 8V4L5 6q-2 .4-2 3v9q0 2 2 2h16V8H4 M21 12h-5v4h5',
    estimate: 'M5 2h14v20H5z M9 7h6 M9 12h.2 M12 12h.2 M15 12h.2 M9 16h.2 M12 16h.2 M15 16h.2',
    settings: 'M9 4V2h6v2l3 2 2-1 2 5-2 1v2l2 1-2 5-2-1-3 2v2H9v-2l-3-2-2 1-2-5 2-1v-2l-2-1 2-5 2 1z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
    plus: 'M12 4v16 M4 12h16',
    next: 'M9 5l7 7-7 7',
    back: 'M15 5l-7 7 7 7',
    arrow: 'M3 12h18 M14 5l7 7-7 7',
    up: 'M5 19 19 5 M6 5h13v13',
    down: 'M19 5 5 19 M18 19H5V6',
    date: 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16',
    shop: 'M4 11v10h16V11 M2 10l3-7h14l3 7q-2 4-5 0-3 4-5 0-3 4-5 0-3 4-5 0 M10 21v-6h4v6',
}
defineProps<{name: keyof typeof paths}>()
</script>

<template>
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:none">
        <path :d="paths[name]" />
    </svg>
</template>
