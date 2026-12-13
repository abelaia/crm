export const NAV_LINKS = [
    {to: '/', label: 'Сегодня', icon: 'today'},
    {to: '/orders', label: 'Заказы', icon: 'orders'},
    {to: '/clients', label: 'Клиенты', icon: 'clients'},
    {to: '/money', label: 'Деньги', icon: 'money'},
] as const

export type NavLink = (typeof NAV_LINKS)[number]

export const PAGE_META: Record<string, {title: string; lead: string}> = {
    '/': {
        title: 'Сегодня',
        lead: 'Что открыто и куда смотреть в первую очередь',
    },
    '/orders': {
        title: 'Заказы',
        lead: 'Доска статусов — смените этап у карточки',
    },
    '/clients': {
        title: 'Клиенты',
        lead: 'Люди и компании, с которыми вы работаете',
    },
    '/money': {
        title: 'Деньги',
        lead: 'Приходы и расходы без лишней бухгалтерии',
    },
}
