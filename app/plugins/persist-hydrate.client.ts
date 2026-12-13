export default defineNuxtPlugin({
    name: 'persist-hydrate',
    enforce: 'post',
    setup() {
        useSettingsStore().hydrateFromStorage()
        useWorkspaceStore().hydrateFromStorage()
        useFleetStore().hydrate()
        useScheduleStore().hydrate()
        useShareStore().hydrate()
        useOpsStore().hydrate()
        usePrefsStore().hydrate()
        useSessionStore().refresh()
    },
})