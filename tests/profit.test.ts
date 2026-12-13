import {describe, expect, it} from 'vitest'
import {jobEconomics} from '../app/utils/profit'

describe('stage 6 economics', () => {
    it('matches the control example', () => {
        const result = jobEconomics(185000, 90000, {
            materials: 62000,
            labor: 45000,
            contractors: 8000,
            other: 5000,
        })
        expect(result.profit).toBe(65000)
        expect(result.margin).toBe(35.1)
        expect(result.receivable).toBe(95000)
    })

    it('changing advance does not change profit', () => {
        const costs = {materials: 62000, labor: 45000, contractors: 8000, other: 5000}
        expect(jobEconomics(185000, 1000, costs).profit).toBe(65000)
        expect(jobEconomics(185000, 185000, costs).profit).toBe(65000)
    })
})
