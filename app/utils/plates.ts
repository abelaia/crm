export function normalizePlate(value: string) {
    return value.replace(/[\s-]/g, '').toUpperCase()
}

export function platesMatch(a: string, b: string) {
    return normalizePlate(a) === normalizePlate(b) && Boolean(normalizePlate(a))
}

export function vinLooksValid(value: string) {
    const vin = value.replace(/\s/g, '').toUpperCase()
    return vin.length === 0 || /^[A-HJ-NPR-Z0-9]{11,17}$/.test(vin)
}

export function possibleVehicleDuplicates(
    current: {id: string; plate: string; vin: string}[],
    candidate: {id?: string; plate: string; vin: string},
) {
    const plate = normalizePlate(candidate.plate)
    const vin = candidate.vin.replace(/\s/g, '').toUpperCase()
    return current.filter((row) => {
        if (candidate.id && row.id === candidate.id) return false
        if (plate && normalizePlate(row.plate) === plate) return true
        if (vin && row.vin.replace(/\s/g, '').toUpperCase() === vin) return true
        return false
    })
}
