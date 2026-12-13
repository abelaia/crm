export const NAV_LINKS = [
    {to: '/app', label: 'Сегодня', icon: 'today'},
    {to: '/app/calendar', label: 'Календарь', icon: 'today'},
    {to: '/app/orders', label: 'Заказы', icon: 'orders'},
    {to: '/app/clients', label: 'Клиенты', icon: 'clients'},
    {to: '/app/cars', label: 'Авто', icon: 'orders'},
    {to: '/app/money', label: 'Деньги', icon: 'money'},
    {to: '/app/estimate', label: 'Смета', icon: 'estimate'},
    {to: '/app/stock', label: 'Склад', icon: 'estimate'},
    {to: '/app/settings', label: 'Настройки', icon: 'settings'},
] as const

export type NavLink = (typeof NAV_LINKS)[number]

export const PAGE_META: Record<string, {title: string; lead: string}> = {
    '/app': {
        title: 'Сегодня',
        lead: 'Что открыто и куда смотреть в первую очередь',
    },
    '/app/calendar': {
        title: 'Календарь',
        lead: 'Мастера, боксы и окна без двойной записи',
    },
    '/app/orders': {
        title: 'Заказы',
        lead: 'Доска статусов — от заявки до выдачи',
    },
    '/app/cars': {
        title: 'Автомобили',
        lead: 'Паспорт машины отдельно от клиента',
    },
    '/app/clients': {
        title: 'Клиенты',
        lead: 'База и история без лишней CRM-мишуры',
    },
    '/app/money': {
        title: 'Деньги',
        lead: 'Приходы, расходы и остаток по кассе',
    },
    '/app/estimate': {
        title: 'Смета',
        lead: 'Считайте работу и материалы, затем оформите заказ',
    },
    '/app/settings': {
        title: 'Настройки',
        lead: 'Мастерская, ссылки и данные',
    },
    '/app/account': {
        title: 'Сервер',
        lead: 'Вход сотрудников и общая база мастерской',
    },
    '/app/stock': {
        title: 'Склад',
        lead: 'Партии, обрезки, резерв и списание',
    },
    '/app/leads': {
        title: 'Обращения',
        lead: 'Источники, отказы и повторные визиты',
    },
    '/app/analytics': {
        title: 'Аналитика',
        lead: 'Касса отдельно от прибыли готовых работ',
    },
    '/app/portfolio': {
        title: 'Портфолио',
        lead: 'Только разрешённые фото результата',
    },
    '/app/trim': {
        title: 'Примерка',
        lead: 'Цвет и строчка на одном сиденье',
    },
    '/app/assistant': {
        title: 'GigaChat',
        lead: 'Черновики без самостоятельных платежей',
    },
}
