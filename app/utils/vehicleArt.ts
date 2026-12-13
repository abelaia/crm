import {sanitizeText} from './sanitize'

export const bodies = {
    sedan: 'Седан', crossover: 'Кроссовер', suv: 'Внедорожник', coupe: 'Купе',
    hatch: 'Хэтчбек', wagon: 'Универсал', van: 'Минивэн', pickup: 'Пикап',
}
export const parts = {wheel: 'Руль', seat: 'Сиденье', door: 'Дверная карта', dash: 'Приборная панель'}
export const paints = {
    silver: ['Серебристый', '#b8bbc2'], white: ['Белый', '#fafafa'], black: ['Чёрный', '#191b22'],
    grey: ['Графит', '#545863'], blue: ['Синий', '#285497'], red: ['Красный', '#bf2328'],
    green: ['Зелёный', '#205447'], beige: ['Бежевый', '#c4aa8d'], orange: ['Оранжевый', '#e97524'],
} as const
export type BodyType = keyof typeof bodies
export type VehicleVisual = {
    make?: string
    model?: string
    body?: BodyType
    color?: keyof typeof paints
    part?: keyof typeof parts
}
export const modelList: Record<string, Record<string, BodyType>> = {
    Audi: {A4:'sedan', A6:'sedan', 'A6 Avant':'wagon', Q5:'crossover', Q7:'crossover'},
    BMW: {X3:'crossover', X5:'crossover', X6:'crossover', M4:'coupe', '5 серия':'sedan'},
    Ford: {'F-150':'pickup', Focus:'hatch', Explorer:'suv'},
    Geely: {Coolray:'crossover', Monjaro:'crossover'},
    Haval: {Jolion:'crossover', H9:'suv'},
    Hyundai: {Solaris:'sedan', Creta:'crossover', Tucson:'crossover'},
    Kia: {Rio:'sedan', Sportage:'crossover', Carnival:'van', 'K5':'sedan'},
    Lada: {Granta:'sedan', Vesta:'sedan', 'Vesta SW':'wagon', Niva:'suv', Largus:'wagon'},
    'Mercedes-Benz': {Vito:'van', 'V-Class':'van', G63:'suv', 'G-Class':'suv', GLE:'crossover', 'E-Class':'sedan'},
    Nissan: {Qashqai:'crossover', Patrol:'suv', 'X-Trail':'crossover'},
    Porsche: {'911':'coupe', Cayenne:'crossover', Macan:'crossover'},
    Toyota: {Camry:'sedan', Corolla:'sedan', RAV4:'crossover', 'Land Cruiser':'suv', Hilux:'pickup', Alphard:'van'},
    Volkswagen: {Golf:'hatch', Polo:'sedan', Tiguan:'crossover', Multivan:'van'},
}
const key = (s = '') => s.toLowerCase().replace(/[\s-]/g, '')
export function modelsFor(make?: string) {
    const name = Object.keys(modelList).find(m => key(m) === key(make) || (m === 'Mercedes-Benz' && key(make) === 'mercedes'))
    return name ? modelList[name]! : {}
}
export function inferBody(car: VehicleVisual) {
    const models = modelsFor(car.make)
    return Object.entries(models).find(([model]) => key(model) === key(car.model))?.[1]
}
export function cleanVisual(raw: unknown): VehicleVisual | undefined {
    if (!raw || typeof raw !== 'object') return
    const v = raw as VehicleVisual
    if (v.part && Object.hasOwn(parts, v.part)) return {part:v.part}
    const make = sanitizeText(String(v.make || ''), 40)
    const model = sanitizeText(String(v.model || ''), 40)
    const body = v.body && Object.hasOwn(bodies, v.body) ? v.body : inferBody({make, model})
    if (!body && !make && !model) return
    return {make, model, body, color:v.color && Object.hasOwn(paints, v.color) ? v.color : 'silver'}
}
export function jobVisual(job?: {title:string; visual?:VehicleVisual | null}, car?: VehicleVisual | null) {
    if (!job || job.visual === null) return
    if (job.visual?.part) return cleanVisual(job.visual)
    const visual = cleanVisual(car) ?? cleanVisual(job.visual)
    if (visual?.body) return visual
    const name = job.title.toLowerCase()
    if (/рул[ьяею]/.test(name)) return {part:'wheel'} as const
    if (/сиден|кресл/.test(name)) return {part:'seat'} as const
    if (/дверн\S* карт/.test(name)) return {part:'door'} as const
    if (/торпед|приборн\S* панел/.test(name)) return {part:'dash'} as const
    if (/vito|вито/.test(name)) return {body:'van'} as const
}
