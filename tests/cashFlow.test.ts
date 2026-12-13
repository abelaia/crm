import {it, expect} from 'vitest'
import {cashTimeline, cashTotals} from '../app/utils/cashFlow'
import type {MoneyRow} from '../app/stores/workspace'
const rows: MoneyRow[] = [
    {id:'m1',kind:'in',amount:100,jobId:'j1',at:'2026-03-01',label:'Оплата'},
    {id:'m2',kind:'in',amount:60,at:'2026-03-01',label:'Другое'},
    {id:'m3',kind:'out',amount:30,jobId:'j1',at:'2026-02-28',label:'Расход'},
]
it('counts order payments only once',()=>{
    expect(cashTotals(rows)).toEqual({payments:100,other:60,expenses:30,net:130,count:1})
})
it('groups across month boundaries and fills inactive days',()=>{
    const week = cashTimeline(rows,'week','2026-03-01')
    expect(week).toHaveLength(7)
    expect(week.map(day=>day.net)).toEqual([0,0,0,0,0,-30,160])
    expect(cashTimeline(rows,'all').map(month=>month.net)).toEqual([-30,160])
    expect(cashTimeline([],'month','2024-02-12')).toHaveLength(29)
})
