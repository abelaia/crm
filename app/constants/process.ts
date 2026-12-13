export const PROCESS_KINDS = [
    {
        value: 'atelier',
        label: 'Автоателье',
        stages: ['Приёмка', 'Демонтаж', 'Раскрой', 'Пошив', 'Сборка', 'Проверка', 'Выдача'],
    },
    {
        value: 'detailing',
        label: 'Детейлинг',
        stages: ['Приёмка', 'Мойка', 'Подготовка', 'Полировка', 'Защита', 'Проверка', 'Выдача'],
    },
    {
        value: 'repair',
        label: 'Ремонт',
        stages: ['Диагностика', 'Согласование', 'Запчасти', 'Ремонт', 'Проверка', 'Выдача'],
    },
    {
        value: 'universal',
        label: 'Универсальный',
        stages: ['Заявка', 'В работе', 'Проверка', 'Выдача'],
    },
] as const

export type ProcessKind = (typeof PROCESS_KINDS)[number]['value']

export function stagesFor(kind: ProcessKind) {
    return PROCESS_KINDS.find(item => item.value === kind)?.stages ?? PROCESS_KINDS[3].stages
}

export function statusFromStage(stage: string) {
    if (stage === 'Выдача' || stage === 'Проверка') return 'done' as const
    if (stage === 'Запчасти' || stage === 'Согласование' || stage === 'Ожидание') return 'waiting' as const
    if (stage === 'Заявка' || stage === 'Приёмка' || stage === 'Диагностика') return 'new' as const
    return 'in_progress' as const
}
