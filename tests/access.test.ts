import {describe, expect, it} from 'vitest'
import {can} from '../server/utils/access'

describe('stage 1 roles', () => {
    it('master cannot write finance unless granted', () => {
        expect(can('master', 'finance.write')).toBe(false)
        expect(can('master', 'finance.write', {canFinance: true})).toBe(true)
        expect(can('accountant', 'jobs.write')).toBe(false)
        expect(can('owner', 'import.write')).toBe(true)
    })
})
