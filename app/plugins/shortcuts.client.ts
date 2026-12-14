function isEditableTarget(target: EventTarget | null) {
    const el = target as HTMLElement | null
    return Boolean(el?.closest('input, textarea, select, [contenteditable="true"]'))
}

/** Физическая клавиша, не зависит от русской раскладки. */
function isModK(event: KeyboardEvent) {
    return (event.ctrlKey || event.metaKey) && event.code === 'KeyK'
}

export default defineNuxtPlugin(() => {
    if (!import.meta.client) return

    window.addEventListener(
        'keydown',
        (event) => {
            const ui = useUiStore()

            if (isModK(event)) {
                event.preventDefault()
                event.stopPropagation()
                ui.toggleSearch(true)
                return
            }

            if (event.key === 'Escape' && ui.searchOpen) {
                event.preventDefault()
                ui.toggleSearch(false)
                return
            }

            if (isEditableTarget(event.target)) return

            if (event.code === 'KeyN' && !event.ctrlKey && !event.metaKey && !event.altKey) {
                const path = useRoute().path
                if (path.startsWith('/app')) {
                    event.preventDefault()
                    ui.openJob()
                }
            }
        },
        true,
    )
})
