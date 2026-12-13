export const BRAND = {
    name: 'Наряд',
    tagline: 'Клиенты, заказы и деньги — без табличного хаоса',
    description: 'Рабочее место для мастерских и сервисного бизнеса: заказы, клиенты, касса и сметы в одном контуре.',
    themeColor: '#0F9F6E',
} as const

export const ASSET_SLOTS = {
    logoMark: '/brand/logo-mark.png',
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
