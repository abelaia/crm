export const JOB_STATUSES = [
    {value: 'new', label: 'Новые', hint: 'Только взяли в работу'},
    {value: 'in_progress', label: 'В работе', hint: 'Сейчас на столе'},
    {value: 'waiting', label: 'Ожидание', hint: 'Материалы или клиент'},
    {value: 'done', label: 'Готово', hint: 'Можно закрывать'},
] as const

export type JobStatus = (typeof JOB_STATUSES)[number]['value']

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
    new: 'Новые',
    in_progress: 'В работе',
    waiting: 'Ожидание',
    done: 'Готово',
}
