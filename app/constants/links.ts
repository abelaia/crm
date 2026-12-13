export type LinkKind = 'materials' | 'ideas'

export interface CatalogLink {
    id: string
    kind: LinkKind
    title: string
    hint: string
    url: string
}

export const LINK_KINDS: {value: LinkKind; label: string}[] = [
    {value: 'materials', label: 'Материалы'},
    {value: 'ideas', label: 'Идеи'},
]

/** Стартовый набор — замените URL в настройках, когда будут свои поставщики. */
export const CATALOG_LINKS: CatalogLink[] = [
    {
        id: 'wb',
        kind: 'materials',
        title: 'Wildberries',
        hint: 'Ткань, нитки, фурнитура',
        url: 'https://www.wildberries.ru/',
    },
    {
        id: 'ozon',
        kind: 'materials',
        title: 'Ozon',
        hint: 'Кожа, клей, инструмент',
        url: 'https://www.ozon.ru/',
    },
    {
        id: 'market',
        kind: 'materials',
        title: 'Яндекс Маркет',
        hint: 'Сравнить поставки',
        url: 'https://market.yandex.ru/',
    },
    {
        id: 'ali',
        kind: 'materials',
        title: 'AliExpress',
        hint: 'Мелочёвка и расходники',
        url: 'https://www.aliexpress.com/',
    },
    {
        id: 'pinterest',
        kind: 'ideas',
        title: 'Pinterest',
        hint: 'Салоны, строчки, цвета',
        url: 'https://www.pinterest.com/',
    },
    {
        id: 'behance',
        kind: 'ideas',
        title: 'Behance',
        hint: 'Референсы интерьеров',
        url: 'https://www.behance.net/',
    },
    {
        id: 'instagram',
        kind: 'ideas',
        title: 'Instagram',
        hint: 'Цехи и готовые работы',
        url: 'https://www.instagram.com/',
    },
    {
        id: 'dzen',
        kind: 'ideas',
        title: 'Дзен',
        hint: 'Обзоры и приёмы',
        url: 'https://dzen.ru/',
    },
]

export const LINK_KIND_LABEL: Record<LinkKind, string> = {
    materials: 'Материалы',
    ideas: 'Идеи',
}