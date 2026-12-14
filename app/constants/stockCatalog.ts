import type {StockItem} from '@/utils/stock'

/** Базовый каталог автоателье / детейлинг / ремонт. Пользователь может добавить своё. */
export const STOCK_CATALOG: Omit<StockItem, 'id'>[] = [
    // Кожа и обивка
    {title: 'Алькантара чёрная', sku: 'ALC-BLK', kind: 'leather', color: 'чёрный', unit: 'м', buy: 4200, sell: 6800, minQty: 3, supplier: 'Юг-кожа', widthMm: 1400},
    {title: 'Алькантара серая', sku: 'ALC-GRY', kind: 'leather', color: 'серый', unit: 'м', buy: 4200, sell: 6800, minQty: 2, supplier: 'Юг-кожа', widthMm: 1400},
    {title: 'Алькантара бежевая', sku: 'ALC-BEG', kind: 'leather', color: 'бежевый', unit: 'м', buy: 4300, sell: 6900, minQty: 2, supplier: 'Юг-кожа', widthMm: 1400},
    {title: 'Наппа чёрная', sku: 'NAP-BLK', kind: 'leather', color: 'чёрный', unit: 'м', buy: 5100, sell: 8200, minQty: 2, supplier: 'Юг-кожа', widthMm: 1350},
    {title: 'Наппа коричневая', sku: 'NAP-BRN', kind: 'leather', color: 'коричневый', unit: 'м', buy: 5200, sell: 8400, minQty: 2, supplier: 'Юг-кожа', widthMm: 1350},
    {title: 'Экокожа чёрная', sku: 'ECO-BLK', kind: 'leather', color: 'чёрный', unit: 'м', buy: 1800, sell: 3200, minQty: 5, supplier: 'СалонТекс', widthMm: 1400},
    {title: 'Экокожа бежевая', sku: 'ECO-BEG', kind: 'leather', color: 'бежевый', unit: 'м', buy: 1850, sell: 3300, minQty: 3, supplier: 'СалонТекс', widthMm: 1400},
    {title: 'Кожа перфорированная', sku: 'LEA-PRF', kind: 'leather', color: 'чёрный', unit: 'м', buy: 5600, sell: 9000, minQty: 1, supplier: 'Юг-кожа', widthMm: 1300},
    {title: 'Нить армированная красная', sku: 'THR-RED', kind: 'other', color: 'красный', unit: 'шт', buy: 180, sell: 0, minQty: 4, supplier: 'СалонТекс'},
    {title: 'Нить армированная чёрная', sku: 'THR-BLK', kind: 'other', color: 'чёрный', unit: 'шт', buy: 160, sell: 0, minQty: 6, supplier: 'СалонТекс'},
    {title: 'Поролон 10 мм', sku: 'FOA-10', kind: 'other', color: '', unit: 'м²', buy: 420, sell: 0, minQty: 5, supplier: 'СалонТекс'},
    {title: 'Поролон 20 мм', sku: 'FOA-20', kind: 'other', color: '', unit: 'м²', buy: 680, sell: 0, minQty: 4, supplier: 'СалонТекс'},
    {title: 'Синтепон', sku: 'SYN-01', kind: 'other', color: '', unit: 'м', buy: 220, sell: 0, minQty: 8, supplier: 'СалонТекс'},
    {title: 'Клей контактный обувной', sku: 'GLU-88', kind: 'chemical', color: '', unit: 'л', buy: 950, sell: 0, minQty: 2, supplier: 'ХимСнаб'},
    {title: 'Клей-спрей для обивки', sku: 'GLU-SP', kind: 'chemical', color: '', unit: 'шт', buy: 480, sell: 0, minQty: 6, supplier: 'ХимСнаб'},
    {title: 'Пластификатор кожи', sku: 'LEA-SOFT', kind: 'chemical', color: '', unit: 'мл', buy: 12, sell: 0, minQty: 200, supplier: 'DetailLab'},
    {title: 'Краска для кожи чёрная', sku: 'DYE-BLK', kind: 'chemical', color: 'чёрный', unit: 'мл', buy: 18, sell: 0, minQty: 250, supplier: 'DetailLab'},
    {title: 'Восстановитель кожи', sku: 'LEA-FIX', kind: 'chemical', color: '', unit: 'мл', buy: 22, sell: 0, minQty: 200, supplier: 'DetailLab'},
    // Детейлинг
    {title: 'Шампунь бесконтакт', sku: 'SHP-NC', kind: 'chemical', color: '', unit: 'л', buy: 620, sell: 0, minQty: 4, supplier: 'DetailLab'},
    {title: 'Очиститель салона', sku: 'INT-CL', kind: 'chemical', color: '', unit: 'л', buy: 780, sell: 0, minQty: 3, supplier: 'DetailLab'},
    {title: 'Очиститель кожи', sku: 'LEA-CL', kind: 'chemical', color: '', unit: 'л', buy: 890, sell: 0, minQty: 2, supplier: 'DetailLab'},
    {title: 'Кондиционер кожи', sku: 'LEA-CD', kind: 'chemical', color: '', unit: 'л', buy: 960, sell: 0, minQty: 2, supplier: 'DetailLab'},
    {title: 'Полироль кузова', sku: 'POL-01', kind: 'chemical', color: '', unit: 'мл', buy: 8, sell: 0, minQty: 500, supplier: 'DetailLab'},
    {title: 'Керамика 50 мл', sku: 'CER-50', kind: 'chemical', color: '', unit: 'мл', buy: 90, sell: 0, minQty: 100, supplier: 'DetailLab'},
    {title: 'Антидождь', sku: 'GLS-RR', kind: 'chemical', color: '', unit: 'мл', buy: 14, sell: 0, minQty: 200, supplier: 'DetailLab'},
    {title: 'Чернитель резины', sku: 'TYR-BK', kind: 'chemical', color: '', unit: 'л', buy: 540, sell: 0, minQty: 2, supplier: 'DetailLab'},
    {title: 'Микрофибра упаковка', sku: 'MCR-20', kind: 'other', color: '', unit: 'шт', buy: 890, sell: 0, minQty: 2, supplier: 'DetailLab'},
    {title: 'Маскировочная плёнка', sku: 'MSK-PL', kind: 'other', color: '', unit: 'рул', buy: 320, sell: 0, minQty: 3, supplier: 'DetailLab'},
    // Запчасти / расходники ремонта
    {title: 'Клипсы обивки набор', sku: 'CLP-50', kind: 'part', color: '', unit: 'уп', buy: 450, sell: 0, minQty: 4, supplier: 'Автозап'},
    {title: 'Пины руля', sku: 'PIN-WH', kind: 'part', color: '', unit: 'уп', buy: 280, sell: 0, minQty: 3, supplier: 'Автозап'},
    {title: 'Подогрев сиденья элемент', sku: 'HT-SEAT', kind: 'part', color: '', unit: 'шт', buy: 2100, sell: 4500, minQty: 1, supplier: 'Автозап'},
    {title: 'Двусторонний скотч 3M', sku: 'TPE-3M', kind: 'other', color: '', unit: 'м', buy: 95, sell: 0, minQty: 20, supplier: 'ХимСнаб'},
    {title: 'Изолента автомобильная', sku: 'ISO-01', kind: 'other', color: 'чёрный', unit: 'шт', buy: 90, sell: 0, minQty: 10, supplier: 'Автозап'},
]

export const STOCK_KIND_LABEL: Record<StockItem['kind'], string> = {
    leather: 'Кожа / ткань',
    chemical: 'Химия',
    part: 'Запчасти',
    other: 'Прочее',
}

export const STOCK_UNITS = ['м', 'м²', 'мл', 'л', 'шт', 'уп', 'рул', 'кг'] as const
