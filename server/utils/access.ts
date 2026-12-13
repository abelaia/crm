export const ROLES = ['owner', 'admin', 'master', 'accountant'] as const
export type Role = (typeof ROLES)[number]

export type Action =
    | 'jobs.read'
    | 'jobs.write'
    | 'jobs.assign'
    | 'finance.read'
    | 'finance.write'
    | 'clients.write'
    | 'settings.write'
    | 'members.write'
    | 'audit.read'
    | 'import.write'

const MATRIX: Record<Role, Action[]> = {
    owner: [
        'jobs.read', 'jobs.write', 'jobs.assign',
        'finance.read', 'finance.write',
        'clients.write', 'settings.write', 'members.write', 'audit.read', 'import.write',
    ],
    admin: [
        'jobs.read', 'jobs.write', 'jobs.assign',
        'finance.read', 'finance.write',
        'clients.write', 'settings.write', 'members.write', 'audit.read', 'import.write',
    ],
    master: [
        'jobs.read', 'jobs.write', 'clients.write',
    ],
    accountant: [
        'jobs.read', 'finance.read', 'finance.write', 'audit.read',
    ],
}

export function can(role: Role, action: Action, extras?: {canFinance?: boolean}) {
    if (role === 'master' && extras?.canFinance && (action === 'finance.read' || action === 'finance.write')) {
        return true
    }
    return MATRIX[role]?.includes(action) ?? false
}

export function isRole(value: unknown): value is Role {
    return typeof value === 'string' && ROLES.includes(value as Role)
}
