import {describe, expect, it} from 'vitest'
import {
    jobDebt,
    jobOverpay,
    paidTowardJob,
    paymentFitsJob,
    periodChange,
    totalReceivable,
} from '../app/utils/settlement'

describe('0.1 receivable after job is done', () => {
    const jobs = [{id: 'j1', amount: 100_000, status: 'done'}]
    const money = [{id: 'm1', jobId: 'j1', kind: 'in' as const, amount: 40_000}]

    it('keeps 60 000 receivable when the job is marked done', () => {
        expect(jobDebt(100_000, paidTowardJob(money, 'j1'))).toBe(60_000)
        expect(totalReceivable(jobs, money)).toBe(60_000)
    })

    it('does not treat another client overpay as this job debt', () => {
        const rows = [
            ...money,
            {id: 'm2', jobId: 'j2', kind: 'in' as const, amount: 5_000},
        ]
        expect(totalReceivable(jobs, rows)).toBe(60_000)
    })

    it('debt is 0 after remaining 60 000 is paid', () => {
        const rows = [
            ...money,
            {id: 'm3', jobId: 'j1', kind: 'in' as const, amount: 60_000},
        ]
        expect(jobDebt(100_000, paidTowardJob(rows, 'j1'))).toBe(0)
        expect(jobOverpay(100_000, paidTowardJob(rows, 'j1'))).toBe(0)
        expect(paymentFitsJob(100_000, 100_000, 5_000)).toBe(false)
    })

    it('storno labelled correction reduces paid amount', () => {
        const rows = [
            ...money,
            {id: 'm4', jobId: 'j1', kind: 'out' as const, amount: 10_000, label: 'Корректировка: аванс'},
        ]
        expect(paidTowardJob(rows, 'j1')).toBe(30_000)
    })

    it('blocks extra 5 000 after the job is fully paid', () => {
        expect(paymentFitsJob(100_000, 100_000, 5_000)).toBe(false)
        expect(paymentFitsJob(100_000, 40_000, 60_000)).toBe(true)
        expect(paymentFitsJob(100_000, 40_000, 60_001)).toBe(false)
    })
})

describe('0.3 period change vs remainder', () => {
    it('labels cash movement as period change, not cash on hand', () => {
        expect(periodChange(20_000, 5_000)).toBe(15_000)
    })
})