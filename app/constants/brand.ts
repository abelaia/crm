export const BRAND = {
    name: 'Ротор',
    tagline: 'Вся мастерская в одной CRM',
    description: 'Рабочее место для мастерских и сервисного бизнеса: заказы, клиенты, касса и сметы в одном контуре.',
    themeColor: '#6036F6',
} as const

export const ASSET_SLOTS = {
    logoMark: '/brand/rotor.png',
    logoWord: '/brand/logo-word.png',
    heroBanner: '/brand/hero-banner.png',
    featureOrders: '/brand/feature-orders.png',
    featureMoney: '/brand/feature-money.png',
    featureClients: '/brand/feature-clients.png',
    iconToday: '/brand/icon-today.png',
    iconOrders: '/brand/icon-orders.png',
    iconClients: '/brand/icon-clients.png',
    iconMoney: '/brand/icon-money.png',
    iconEstimate: '/brand/icon-estimate.png',
    iconSettings: '/brand/icon-settings.png',
} as const

export const NAV_ICONS = {
    today: ASSET_SLOTS.iconToday,
    orders: ASSET_SLOTS.iconOrders,
    clients: ASSET_SLOTS.iconClients,
    money: ASSET_SLOTS.iconMoney,
    estimate: ASSET_SLOTS.iconEstimate,
    settings: ASSET_SLOTS.iconSettings,
} as const
