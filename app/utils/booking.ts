export interface TimeRange {
    resourceId: string
    startsAt: number
    endsAt: number
    id?: string
}

export function rangesOverlap(a: TimeRange, b: TimeRange) {
    return a.startsAt < b.endsAt && a.endsAt > b.startsAt
}

export function findConflicts(existing: TimeRange[], next: TimeRange) {
    return existing.filter(row =>
        row.resourceId === next.resourceId
        && row.id !== next.id
        && rangesOverlap(row, next),
    )
}

export function earliestJointStart(aFreeFrom: number, bFreeFrom: number) {
    return Math.max(aFreeFrom, bFreeFrom)
}

export function slotFromHours(dayIso: string, hour: number, durationHours: number) {
    const start = new Date(`${dayIso}T${String(hour).padStart(2, '0')}:00:00`)
    const end = new Date(start.getTime() + durationHours * 3600000)
    return {startsAt: start.getTime(), endsAt: end.getTime()}
}
