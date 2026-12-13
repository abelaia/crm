import {describe, expect, it} from 'vitest'

describe('stage 5 extra work version', () => {
    it('second click on the same pending offer does not double the amount', () => {
        const offer = {status: 'pending' as const, price: 4500, applied: false}
        function decide(accept: boolean) {
            if (offer.status !== 'pending') return 0
            offer.status = accept ? 'accepted' : 'declined'
            if (offer.status === 'accepted' && !offer.applied) {
                offer.applied = true
                return offer.price
            }
            return 0
        }
        expect(decide(true)).toBe(4500)
        expect(decide(true)).toBe(0)
    })
})