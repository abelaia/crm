export type ThemeMode = 'dark' | 'light'

const STORAGE_KEY = 'nit-prefs-v1'

interface PrefsState {
    theme: ThemeMode
    pins: string[]
    recents: {kind: 'job' | 'client' | 'car'; id: string; title: string; at: number}[]
    savedQuery: string
    showPin: string
}

function defaults(): PrefsState {
    return {theme: 'light', pins: [], recents: [], savedQuery: '', showPin: '2580'}
}

function load(): PrefsState {
    if (!import.meta.client) return defaults()
    try {
        return {...defaults(), ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')}
    }
    catch {
        return defaults()
    }
}

function applyTheme(theme: ThemeMode) {
    if (!import.meta.client) return
    document.documentElement.dataset.theme = theme
}

export const usePrefsStore = defineStore('prefs', () => {
    const state = ref<PrefsState>(load())
    const persist = ref(false)

    function hydrate() {
        if (!import.meta.client) return
        state.value = load()
        persist.value = true
        applyTheme(state.value.theme)
    }

    if (import.meta.client) {
        watch(state, () => {
            if (!persist.value) return
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.value))
            applyTheme(state.value.theme)
        }, {deep: true})
    }

    function toggleTheme() {
        state.value.theme = state.value.theme === 'dark' ? 'light' : 'dark'
    }

    function pin(id: string) {
        if (state.value.pins.includes(id)) state.value.pins = state.value.pins.filter(item => item !== id)
        else state.value.pins = [id, ...state.value.pins].slice(0, 12)
    }

    function remember(kind: PrefsState['recents'][number]['kind'], id: string, title: string) {
        state.value.recents = [{kind, id, title, at: Date.now()}, ...state.value.recents.filter(item => item.id !== id)].slice(0, 12)
    }

    return {state, hydrate, toggleTheme, pin, remember}
})
