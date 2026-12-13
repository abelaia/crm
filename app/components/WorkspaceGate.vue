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
                <p class="gate__eyebrow">Кабинет Наряд</p>
                <h2 id="gate-title">Это рабочее место мастерской</h2>
                <p class="gate__lead">
                    Клиенты, заказы и касса хранятся в этом браузере на устройстве. Перед сменой компьютера сделайте копию в настройках.
                    Можно начать пустой кабинет или открыть учебный пример — он не подмешивается к уже сохранённой базе.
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
