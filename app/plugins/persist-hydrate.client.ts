export default defineNuxtPlugin({
    name: 'persist-hydrate',
    enforce: 'post',
    setup() {
        useSettingsStore().hydrateFromStorage()
        useWorkspaceStore().hydrateFromStorage()
    },
})