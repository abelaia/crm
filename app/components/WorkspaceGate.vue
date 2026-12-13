<script setup lang="ts">
const settings = useSettingsStore()
const store = useWorkspaceStore()
const shop = ref(settings.shopName === 'Мастерская' || settings.shopName === 'Ателье (пример)' ? '' : settings.shopName)

onMounted(() => {
    if (settings.workspaceMode === 'unset' && !store.isEmpty) {
        settings.setWorkspaceMode('demo')
    }
})

const open = computed(() => settings.workspaceMode === 'unset' && store.isEmpty)

function startLive() {
    store.startLive(shop.value.trim() || 'Мастерская')
}

function startDemo() {
    store.resetDemo()
}
</script>

<template>
    <Teleport to="body">
        <div v-if="open" class="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
            <div class="gate__panel">
                <NuxtLink to="/"><BrandMark /></NuxtLink>
                <h2 id="gate-title">Открыть мастерскую</h2>
                <p class="gate__lead">
                    Записи сохраняются в этом браузере. Начните со своей мастерской или изучите пример с готовыми заказами.
                </p>
                <label class="gate__field">
                    <span>Как называется мастерская</span>
                    <input v-model="shop" type="text" maxlength="80" placeholder="Например, Ателье на Гаражной">
                </label>
                <div class="gate__actions">
                    <button type="button" class="gate__cta" @click="startLive">Начать свой кабинет</button>
                    <button type="button" class="gate__ghost" @click="startDemo">Сначала показать пример</button>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style lang="scss">
@use '@/assets/styles/components/workspace-gate' as *;
</style>
