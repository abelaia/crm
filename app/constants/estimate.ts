export const ESTIMATE_LINE_KINDS = [
    {value: 'work', label: 'Работа'},
    {value: 'material', label: 'Материал'},
    {value: 'extra', label: 'Доп.'},
] as const

export type EstimateLineKind = (typeof ESTIMATE_LINE_KINDS)[number]['value']
