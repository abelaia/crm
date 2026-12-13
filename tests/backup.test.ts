import {describe, expect, it} from 'vitest'
import {parseWorkspaceBackup} from '../app/utils/backup'

const v1 = JSON.stringify({
    clients: [{id: 'c1', name: 'Иван', phone: '', note: ''}],
    jobs: [{
        id: 'j1',
        title: 'Руль',
        clientId: 'c1',
        status: 'done',
        amount: 100000,
        due: '2026-01-01',
        materials: 'Кожа без цен',
        createdAt: '2026-01-01',
    }],
    money: [{id: 'm1', label: 'Аванс', kind: 'in', amount: 40000, at: '2026-01-01', jobId: 'j1', clientId: 'c1'}],
})

describe('0.4 migrate v1 json', () => {
    it('reads version-1 local dump without estimate prices', () => {
        const data = parseWorkspaceBackup(v1)
        expect(data.clients[0]?.name).toBe('Иван')
        expect(data.jobs[0]?.materials).toBe('Кожа без цен')
        expect(data.jobs[0]?.estimate).toBeNull()
        expect(data.money[0]?.amount).toBe(40000)
    })

    it('keeps snapshot lines on version-2 dump', () => {
        const data = parseWorkspaceBackup(JSON.stringify({
            version: 2,
            clients: [{id: 'c1', name: 'Иван', phone: '', note: ''}],
            jobs: [{
                id: 'j1',
                title: 'Салон',
                clientId: 'c1',
                status: 'new',
                amount: 16200,
                due: '2026-12-13',
                materials: '',
                createdAt: '2026-12-13',
                estimate: {
                    version: 1,
                    title: 'Салон',
                    discountPercent: 10,
                    subtotal: 18000,
                    discountAmount: 1800,
                    total: 16200,
                    createdAt: '2026-12-13',
                    lines: [
                        {id: 'e1', kind: 'work', title: 'Пошив', unit: 'шт', qty: 2, price: 5000, sum: 10000},
                        {id: 'e2', kind: 'material', title: 'Кожа', unit: 'шт', qty: 1, price: 8000, sum: 8000},
                    ],
                },
            }],
            money: [],
        }))
        expect(data.jobs[0]?.estimate?.total).toBe(16200)
        expect(data.jobs[0]?.estimate?.lines).toHaveLength(2)
    })

    it('rejects broken json without applying', () => {
        expect(() => parseWorkspaceBackup('{not json')).toThrow('invalid_json')
    })
})