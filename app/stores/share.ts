import {createId} from '@/utils/id'

export interface LocalShare {
    token: string
    jobId: string
    expiresAt: number
}

const STORAGE_KEY = 'nit-share-v1'

function load(): LocalShare[] {
    if (!import.meta.client) return []
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as LocalShare[]
    }
    catch {
        return []
    }
}

export const useShareStore = defineStore('share', () => {
    const links = ref<LocalShare[]>([])
    const persist = ref(false)

    function hydrate() {
        if (!import.meta.client) return
        links.value = load()
        persist.value = true
    }

    if (import.meta.client) {
        watch(links, () => {
            if (!persist.value) return
            localStorage.setItem(STORAGE_KEY, JSON.stringify(links.value))
        }, {deep: true})
    }

    function createLink(jobId: string, days = 7) {
        const row: LocalShare = {
            token: createId('sh'),
            jobId,
            expiresAt: Date.now() + days * 86400000,
        }
        links.value.unshift(row)
        return row
    }

    function find(token: string) {
        return links.value.find(row => row.token === token && row.expiresAt > Date.now())
    }

    function revoke(token: string) {
        links.value = links.value.filter(row => row.token !== token)
    }

    return {links, hydrate, createLink, find, revoke}
})
