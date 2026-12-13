export type ToastKind = 'good' | 'warn' | 'neutral'

export interface ToastItem {
    id: string
    message: string
    kind: ToastKind
}

export const useToastStore = defineStore('toast', () => {
    const items = ref<ToastItem[]>([])

    function dismiss(id: string) {
        items.value = items.value.filter(item => item.id !== id)
    }

    function push(message: string, kind: ToastKind = 'good') {
        const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        items.value.push({id, message, kind})
        if (import.meta.client) {
            window.setTimeout(() => dismiss(id), 3200)
        }
    }

    return {items, push, dismiss}
})