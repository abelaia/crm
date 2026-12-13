import {it, expect} from 'vitest'
import {cleanVisual, inferBody, jobVisual} from '../app/utils/vehicleArt'
import {parseWorkspaceBackup} from '../app/utils/backup'

it('matches a known model, keeps a manual override and accepts unknown cars', () => {
    expect(inferBody({make:'ford', model:'F150'})).toBe('pickup')
    expect(cleanVisual({make:'Audi',model:'A6',body:'wagon'})?.body).toBe('wagon')
    expect(cleanVisual({make:'Custom',body:'suv'})?.body).toBe('suv')
    expect(cleanVisual({body:'../x',part:'constructor'})).toBeUndefined()
})

it('chooses a part only when no explicit car is selected', () => {
    expect(jobVisual({title:'Перетяжка руля'})).toEqual({part:'wheel'})
    expect(jobVisual({title:'Руль'}, {make:'BMW', model:'X5'})).toMatchObject({body:'crossover'})
    expect(jobVisual({title:'Пошив чехла'})).toBeUndefined()
})

it('restores a vehicle snapshot without a local fleet', () => {
    const {jobs} = parseWorkspaceBackup(JSON.stringify({
        clients:[{id:'c1',name:'Иван'}], money:[],
        jobs:[{id:'j1',clientId:'c1',title:'Полировка',status:'new',vehicleId:'v_abc',visual:{body:'van',color:'red'}}],
    }))
    expect(jobs[0]?.vehicleId).toBe('v_abc')
    expect(jobVisual(jobs[0])).toMatchObject({body:'van',color:'red'})
})
