import {CATALOG_LINKS, type LinkKind} from '@/constants/links'
import {createId} from '@/utils/id'
import {isSafeId, sanitizeHttpUrl, sanitizeText} from '@/utils/sanitize'

export type MoneyPeriod = 'month' | 'week' | 'all'
export type WorkspaceMode = 'unset' | 'live' | 'demo'

export interface CustomLink {
    id: string
    kind: LinkKind
    title: string
    url: string
}

export interface AppSettings {
    shopName: string
    moneyPeriod: MoneyPeriod
    hiddenLinkIds: string[]
    customLinks: CustomLink[]
    workspaceMode: WorkspaceMode
    guideDismissed: boolean
}

const STORAGE_KEY = 'nit-settings-v1'
export const MAX_CUSTOM_LINKS = 24

const defaults: AppSettings = {
    shopName: 'Мастерская',
    moneyPeriod: 'month',
    hiddenLinkIds: [],
    customLinks: [],
    workspaceMode: 'unset',
    guideDismissed: false,
}

function parseCustomLink(raw: unknown): CustomLink | null {
    if (!raw || typeof raw !== 'object') return null
    const row = raw as Record<string, unknown>
    if (!isSafeId(row.id, 'l')) return null
    const title = sanitizeText(String(row.title ?? ''), 60)
    const url = sanitizeHttpUrl(String(row.url ?? ''))
    if (!title || !url) return null
    const kind: LinkKind = row.kind === 'ideas' ? 'ideas' : 'materials'
    return {id: row.id as string, kind, title, url}
}

function load(): AppSettings {
    if (!import.meta.client) return structuredClone(defaults)
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return structuredClone(defaults)
        const parsed = JSON.parse(raw) as Partial<AppSettings>
        const period: MoneyPeriod = parsed.moneyPeriod === 'week' || parsed.moneyPeriod === 'all'
            ? parsed.moneyPeriod
            : 'month'
        const hiddenLinkIds = Array.isArray(parsed.hiddenLinkIds)
            ? parsed.hiddenLinkIds.filter((id): id is string => typeof id === 'string' && id.length < 40).slice(0, 80)
            : []
        const customLinks = Array.isArray(parsed.customLinks)
            ? parsed.customLinks.map(parseCustomLink).filter((item): item is CustomLink => Boolean(item)).slice(0, MAX_CUSTOM_LINKS)
            : []
        const workspaceMode: WorkspaceMode = parsed.workspaceMode === 'live' || parsed.workspaceMode === 'demo'
            ? parsed.workspaceMode
            : 'unset'
        return {
            shopName: sanitizeText(String(parsed.shopName ?? ''), 80) || defaults.shopName,
            moneyPeriod: period,
            hiddenLinkIds,
            customLinks,
            workspaceMode,
            guideDismissed: Boolean(parsed.guideDismissed),
        }
    }
    catch {
        return structuredClone(defaults)
    }
}

export const useSettingsStore = defineStore('settings', () => {
    const initial = load()
    const shopName = ref(initial.shopName)
    const moneyPeriod = ref<MoneyPeriod>(initial.moneyPeriod)
    const hiddenLinkIds = ref<string[]>(initial.hiddenLinkIds)
    const customLinks = ref<CustomLink[]>(initial.customLinks)
    const workspaceMode = ref<WorkspaceMode>(initial.workspaceMode)
    const guideDismissed = ref(initial.guideDismissed)

    const persistEnabled = ref(false)

    function hydrateFromStorage() {
        if (!import.meta.client) return
        const loaded = load()
        shopName.value = loaded.shopName
        moneyPeriod.value = loaded.moneyPeriod
        hiddenLinkIds.value = loaded.hiddenLinkIds
        customLinks.value = loaded.customLinks
        workspaceMode.value = loaded.workspaceMode
        guideDismissed.value = loaded.guideDismissed
        persistEnabled.value = true
    }

    if (import.meta.client) {
        watch([shopName, moneyPeriod, hiddenLinkIds, customLinks, workspaceMode, guideDismissed], () => {
            if (!persistEnabled.value) return
            const payload: AppSettings = {
                shopName: shopName.value.trim() || defaults.shopName,
                moneyPeriod: moneyPeriod.value,
                hiddenLinkIds: hiddenLinkIds.value,
                customLinks: customLinks.value,
                workspaceMode: workspaceMode.value,
                guideDismissed: guideDismissed.value,
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
        }, {deep: true})
    }

    const visibleLinks = computed(() => {
        const hidden = new Set(hiddenLinkIds.value)
        const catalog = CATALOG_LINKS
            .filter(item => !hidden.has(item.id))
            .map(item => ({...item, source: 'catalog' as const}))
        const custom = customLinks.value.map(item => ({
            ...item,
            hint: 'Своя ссылка',
            source: 'custom' as const,
        }))
        return [...catalog, ...custom]
    })

    function setShopName(name: string) {
        shopName.value = sanitizeText(name, 80) || defaults.shopName
    }

    function setMoneyPeriod(period: MoneyPeriod) {
        moneyPeriod.value = period
    }

    function hideCatalogLink(id: string) {
        if (!CATALOG_LINKS.some(item => item.id === id)) return
        if (!hiddenLinkIds.value.includes(id)) hiddenLinkIds.value = [...hiddenLinkIds.value, id]
    }

    function showCatalogLink(id: string) {
        hiddenLinkIds.value = hiddenLinkIds.value.filter(item => item !== id)
    }

    function addCustomLink(input: {title: string; url: string; kind: LinkKind}) {
        if (customLinks.value.length >= MAX_CUSTOM_LINKS) return null
        const title = sanitizeText(input.title, 60)
        const url = sanitizeHttpUrl(input.url)
        if (!title || !url) return null
        const row: CustomLink = {
            id: createId('l'),
            kind: input.kind === 'ideas' ? 'ideas' : 'materials',
            title,
            url,
        }
        customLinks.value = [...customLinks.value, row]
        return row
    }

    function removeCustomLink(id: string) {
        customLinks.value = customLinks.value.filter(item => item.id !== id)
    }

    function setWorkspaceMode(mode: WorkspaceMode) {
        workspaceMode.value = mode
    }

    function dismissGuide() {
        guideDismissed.value = true
    }

    function showGuide() {
        guideDismissed.value = false
    }

    return {
        shopName,
        moneyPeriod,
        hiddenLinkIds,
        customLinks,
        workspaceMode,
        guideDismissed,
        visibleLinks,
        setShopName,
        setMoneyPeriod,
        hideCatalogLink,
        showCatalogLink,
        addCustomLink,
        removeCustomLink,
        setWorkspaceMode,
        dismissGuide,
        showGuide,
        hydrateFromStorage,
    }
})