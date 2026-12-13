export type AccountKind = 'cash' | 'card' | 'bank'

export interface LedgerAccount {
    id: string
    title: string
    kind: AccountKind
    opening: number
}

export interface LedgerLine {
    id: string
    accountId: string
    amount: number
    at: string
    kind: 'in' | 'out' | 'transfer'
    counterpartyAccountId?: string
    category?: string
    jobId?: string
    label: string
}

export function accountBalance(account: LedgerAccount, lines: LedgerLine[]) {
    return lines.reduce((sum, line) => {
        if (line.accountId !== account.id && line.counterpartyAccountId !== account.id) return sum
        if (line.kind === 'transfer') {
            if (line.accountId === account.id) return sum - line.amount
            if (line.counterpartyAccountId === account.id) return sum + line.amount
            return sum
        }
        if (line.accountId !== account.id) return sum
        return line.kind === 'in' ? sum + line.amount : sum - line.amount
    }, account.opening)
}

export function periodRevenue(lines: LedgerLine[]) {
    return lines.filter(line => line.kind === 'in').reduce((sum, line) => sum + line.amount, 0)
}

export function transferDoesNotChangeRevenue(before: LedgerLine[], transfer: LedgerLine) {
    return periodRevenue(before) === periodRevenue([...before, transfer])
}
