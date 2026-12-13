export interface SessionUser {
    id: string
    email: string
    name: string
}

export const useSessionStore = defineStore('session', () => {
    const user = ref<SessionUser | null>(null)
    const workshop = ref<{id: string; name: string; isDemo: boolean} | null>(null)
    const role = ref('')
    const online = ref(false)

    async function refresh() {
        try {
            const data = await $fetch<{user: SessionUser; workshop: {id: string; name: string; isDemo: boolean}; role: string}>('/api/auth/me')
            user.value = data.user
            workshop.value = data.workshop
            role.value = data.role
            online.value = true
        }
        catch {
            user.value = null
            workshop.value = null
            role.value = ''
            online.value = false
        }
    }

    async function register(payload: {email: string; password: string; name: string; shop: string}) {
        const data = await $fetch<{user: SessionUser; workshop: {id: string; name: string; isDemo: boolean}; role: string}>('/api/auth/register', {
            method: 'POST',
            body: payload,
        })
        user.value = data.user
        workshop.value = data.workshop
        role.value = data.role
        online.value = true
        return data
    }

    async function login(payload: {email: string; password: string}) {
        const data = await $fetch<{user: SessionUser; workshop: {id: string; name: string; isDemo: boolean}; role: string}>('/api/auth/login', {
            method: 'POST',
            body: payload,
        })
        user.value = data.user
        workshop.value = data.workshop
        role.value = data.role
        online.value = true
        return data
    }

    async function logout() {
        await $fetch('/api/auth/logout', {method: 'POST'})
        user.value = null
        workshop.value = null
        role.value = ''
        online.value = false
    }

    return {user, workshop, role, online, refresh, register, login, logout}
})
