export const BODY_ZONES = [
    {id: 'hood', label: 'Капот', x: 42, y: 8, w: 16, h: 18},
    {id: 'roof', label: 'Крыша', x: 40, y: 28, w: 20, h: 12},
    {id: 'door-l', label: 'Дверь слева', x: 22, y: 32, w: 16, h: 22},
    {id: 'door-r', label: 'Дверь справа', x: 62, y: 32, w: 16, h: 22},
    {id: 'bumper-f', label: 'Бампер передний', x: 38, y: 2, w: 24, h: 8},
    {id: 'bumper-r', label: 'Бампер задний', x: 38, y: 78, w: 24, h: 8},
    {id: 'wheel-fl', label: 'Колесо ПЛ', x: 18, y: 18, w: 12, h: 12},
    {id: 'wheel-fr', label: 'Колесо ПП', x: 70, y: 18, w: 12, h: 12},
    {id: 'wheel-rl', label: 'Колесо ЗЛ', x: 18, y: 62, w: 12, h: 12},
    {id: 'wheel-rr', label: 'Колесо ЗП', x: 70, y: 62, w: 12, h: 12},
    {id: 'trunk', label: 'Багажник', x: 40, y: 62, w: 20, h: 14},
] as const

export const ZONE_WORK: Record<string, string> = {
    hood: 'Полировка капота',
    'door-l': 'Устранение царапины на двери',
    'door-r': 'Устранение царапины на двери',
    'seat-side': 'Ремонт боковины сиденья',
    'seat-foam': 'Ремонт наполнителя',
    'seat-heat': 'Ремонт подогрева',
    'seat-cover': 'Замена обивки',
    trunk: 'Оклейка багажника',
}

export const SEAT_ZONES = [
    {id: 'seat-side', label: 'Боковина сиденья'},
    {id: 'seat-foam', label: 'Наполнитель'},
    {id: 'seat-heat', label: 'Подогрев'},
    {id: 'seat-cover', label: 'Обивка'},
] as const
