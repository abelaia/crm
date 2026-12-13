import type {VehicleVisual} from '@/utils/vehicleArt'
import {possibleVehicleDuplicates, normalizePlate, vinLooksValid} from '@/utils/plates'
import {createId} from '@/utils/id'
import {sanitizeText} from '@/utils/sanitize'

export interface Vehicle extends Pick<VehicleVisual, 'body' | 'color'> {
    id: string
    clientId: string
    make: string
    model: string
    year: number | null
    plate: string
    vin: string
    mileage: number | null
    notes: string
    threadColor?: string
    leather?: string
    supplier?: string
    previousClientId?: string | null
}

export type VehicleInput = Omit<Vehicle, 'id'> & {id?: string}

const STORAGE_KEY = 'nit-fleet-v1'

function load(): Vehicle[] {
    if (!import.meta.client) return []
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return []
        const parsed = JSON.parse(raw) as Vehicle[]
        return Array.isArray(parsed) ? parsed : []
    }
    catch {
        return []
    }
}

export const useFleetStore = defineStore('fleet', () => {
    const vehicles = ref<Vehicle[]>(load())
    const persist = ref(false)

    function hydrate() {
        if (!import.meta.client) return
        vehicles.value = load()
        persist.value = true
    }

    if (import.meta.client) {
        watch(vehicles, () => {
            if (!persist.value) return
            localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles.value))
        }, {deep: true})
    }

    function vehiclesForClient(clientId: string) {
        return vehicles.value.filter(row => row.clientId === clientId)
    }

    function getVehicle(id: string) {
        return vehicles.value.find(row => row.id === id)
    }

    function searchVehicles(query: string) {
        const q = query.trim().toLowerCase()
        const plate = normalizePlate(query)
        if (!q) return vehicles.value
        return vehicles.value.filter(row =>
            row.make.toLowerCase().includes(q)
            || row.model.toLowerCase().includes(q)
            || row.vin.toLowerCase().includes(q)
            || normalizePlate(row.plate).includes(plate)
            || row.notes.toLowerCase().includes(q),
        )
    }

    function saveVehicle(input: VehicleInput) {
        const make = sanitizeText(input.make, 40)
        const model = sanitizeText(input.model, 40)
        const plate = sanitizeText(input.plate, 16)
        const vin = sanitizeText(input.vin, 20).toUpperCase()
        if (!vinLooksValid(vin)) return null
        const dups = possibleVehicleDuplicates(vehicles.value, {id: input.id, plate, vin})
        const row: Vehicle = {
            id: input.id || createId('v'),
            clientId: input.clientId,
            body: input.body,
            color: input.color,
            make,
            model,
            year: input.year || null,
            plate,
            vin,
            mileage: input.mileage ?? null,
            notes: sanitizeText(input.notes || '', 400),
            threadColor: sanitizeText(input.threadColor || '', 40),
            leather: sanitizeText(input.leather || '', 80),
            supplier: sanitizeText(input.supplier || '', 80),
        }
        const idx = vehicles.value.findIndex(item => item.id === row.id)
        if (idx >= 0) vehicles.value[idx] = row
        else vehicles.value.unshift(row)
        return {row, duplicates: dups}
    }

    function removeVehicle(id: string) {
        vehicles.value = vehicles.value.filter(row => row.id !== id)
    }

    function transferOwnership(id: string, nextClientId: string) {
        const row = vehicles.value.find(item => item.id === id)
        if (!row || row.clientId === nextClientId) return null
        row.previousClientId = row.clientId
        row.clientId = nextClientId
        return row
    }

    return {vehicles, hydrate, vehiclesForClient, getVehicle, searchVehicles, saveVehicle, removeVehicle, transferOwnership}
})
