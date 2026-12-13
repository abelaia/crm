export interface EstimateVariant {
    id: string
    level: 'base' | 'opt' | 'premium'
    title: string
    days: number
    total: number
    note: string
}

export function pickVariant(list: EstimateVariant[], id: string) {
    return list.find(item => item.id === id) || null
}

export function atelierDefaults(): EstimateVariant[] {
    return [
        {id: 'base', level: 'base', title: 'База', days: 5, total: 12000, note: 'Экокожа, стандартная нить'},
        {id: 'opt', level: 'opt', title: 'Оптимум', days: 7, total: 18000, note: 'Наппа, контрастная строчка'},
        {id: 'premium', level: 'premium', title: 'Премиум', days: 10, total: 28000, note: 'Натуральная кожа, цвет по каталогу'},
    ]
}
