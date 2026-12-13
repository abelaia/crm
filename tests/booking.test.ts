import {describe, expect, it} from 'vitest'
import {earliestJointStart, findConflicts, slotFromHours} from '../app/utils/booking'

describe('stage 3 booking', () => {
    it('joint window is the later free start', () => {
        const master = new Date('2026-12-18T13:00:00').getTime()
        const bay = new Date('2026-12-18T14:00:00').getTime()
        expect(earliestJointStart(master, bay)).toBe(bay)
    })

    it('rejects parallel booking of the same bay', () => {
        const slot = slotFromHours('2026-12-18', 14, 2)
        const existing = [{id: 'b1', resourceId: 'bay-1', ...slot}]
        const next = {id: 'b2', resourceId: 'bay-1', ...slot}
        expect(findConflicts(existing, next)).toHaveLength(1)
    })
})
