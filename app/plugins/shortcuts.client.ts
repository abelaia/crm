export default defineNuxtPlugin(() => {
    if (!import.meta.client) return

    window.addEventListener('keydown', (event) => {
        const ui = useUiStore()
        const target = event.target as HTMLElement | null
        const typing = target?.closest('input, textarea, select, [contenteditable="true"]')

        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault()
            ui.toggleSearch(true)
            return
        }

        if (event.key === 'Escape' && ui.searchOpen) {
            event.preventDefault()
            ui.toggleSearch(false)
            return
        }

        if (typing) return

        if (event.key.toLowerCase() === 'n' && !event.ctrlKey && !event.metaKey) {
            const path = useRoute().path
            if (path.startsWith('/app')) {
                event.preventDefault()
                ui.openJob()
            }
        }
    })
})