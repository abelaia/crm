<script setup lang="ts">
const ops = useOpsStore()
const store = useWorkspaceStore()
const publicPhotos = computed(() => ops.state.photos.filter(item => item.public && item.group === 'result'))
</script>

<template>
    <div class="page-clients">
        <p class="page-clients__empty">В портфолио только фото с отдельным разрешением. Процесс и номера не публикуются сами.</p>
        <div style="display: flex; flex-wrap: wrap; gap: 0.75rem">
            <figure v-for="photo in publicPhotos" :key="photo.id">
                <img :src="photo.src" alt="" width="180" style="border-radius: 12px">
                <figcaption>{{ store.getJob(photo.jobId)?.title }}</figcaption>
            </figure>
        </div>
        <p v-if="!publicPhotos.length">Пока нечего показать — отметьте результат как публичный в заказе.</p>
    </div>
</template>

<style lang="scss">
@use '@/assets/styles/pages/clients' as *;
</style>
