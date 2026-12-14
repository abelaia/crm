export const WORKSHOP_MASTERS = [
    {id: 'master-1', title: 'Мастер 1'},
    {id: 'master-2', title: 'Мастер 2'},
] as const

export const WORKSHOP_BAYS = [
    {id: 'bay-1', title: 'Пост 1'},
    {id: 'bay-2', title: 'Пост 2'},
] as const

export function resourceLabel(kind: 'master' | 'bay' | 'car', id: string) {
    if (kind === 'master') return WORKSHOP_MASTERS.find((row) => row.id === id)?.title || 'Мастер'
    if (kind === 'bay') return WORKSHOP_BAYS.find((row) => row.id === id)?.title || 'Пост'
    return 'Авто клиента'
}
