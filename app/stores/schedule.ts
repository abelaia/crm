import {createId} from '@/utils/id'
import {findConflicts, type TimeRange} from '@/utils/booking'
import {sanitizeText} from '@/utils/sanitize'

export type ResourceKind = 'master' | 'bay' | 'car'

export interface Booking {
    id: string
    jobId?: string
    title: string
    resourceKind: ResourceKind
    resourceId: string
    startsAt: number
    endsAt: number
    status?: 'pending' | 'confirmed'
}

const STORAGE_KEY = 'nit-schedule-v1'

function load(): Booking[] {
    if (!import.meta.client) return []
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return []
        const parsed = JSON.parse(raw) as Booking[]
        return Array.isArray(parsed) ? parsed : []
    }
    catch {
        return []
    }
}

export const useScheduleStore = defineStore('schedule', () => {
    const bookings = ref<Booking[]>(load())
    const persist = ref(false)

    function hydrate() {
        if (!import.meta.client) return
        bookings.value = load()
        persist.value = true
    }

    if (import.meta.client) {
        watch(bookings, () => {
            if (!persist.value) return
            localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings.value))
        }, {deep: true})
    }

    function saveBooking(input: Omit<Booking, 'id'> & {id?: string}) {
        const title = sanitizeText(input.title, 120)
        const next: Booking = {
            id: input.id || createId('b'),
            jobId: input.jobId,
            title: title || 'Запись',
            resourceKind: input.resourceKind,
            resourceId: input.resourceId,
            startsAt: input.startsAt,
            endsAt: input.endsAt,
            status: input.status || 'confirmed',
        }
        const conflicts = findConflicts(bookings.value as TimeRange[], next)
        if (conflicts.length) return {ok: false as const, conflicts, row: next}
        const idx = bookings.value.findIndex(row => row.id === next.id)
        if (idx >= 0) bookings.value[idx] = next
        else bookings.value.push(next)
        return {ok: true as const, conflicts: [], row: next}
    }

    function removeBooking(id: string) {
        bookings.value = bookings.value.filter(row => row.id !== id)
    }

    function forDay(iso: string) {
        const start = new Date(`${iso}T00:00:00`).getTime()
        const end = start + 86400000
        return bookings.value.filter(row => row.startsAt < end && row.endsAt > start)
    }

    function forRange(fromIso: string, days: number) {
        const start = new Date(`${fromIso}T00:00:00`).getTime()
        const end = start + days * 86400000
        return bookings.value.filter(row => row.startsAt < end && row.endsAt > start)
    }

    function confirmBooking(id: string) {
        const row = bookings.value.find(item => item.id === id)
        if (row) row.status = 'confirmed'
    }

    return {bookings, hydrate, saveBooking, removeBooking, forDay, forRange, confirmBooking}
})
