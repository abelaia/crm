export function incomingPaid(amount: number, kind: 'in' | 'out') {
    if (kind !== 'in') return 0
    return Math.max(0, Math.round(amount) || 0)
}

export function paidTowardJob(
    rows: {jobId?: string; kind: 'in' | 'out'; amount: number; id?: string}[],
    jobId: string,
    exceptId?: string,
) {
    let sum = 0
    for (const row of rows) {
        if (row.jobId !== jobId || row.kind !== 'in') continue
        if (exceptId && row.id === exceptId) continue
        sum += incomingPaid(row.amount, row.kind)
    }
    return sum
}

export function jobDebt(jobAmount: number, paid: number) {
    return Math.max(0, Math.round(jobAmount || 0) - Math.round(paid || 0))
}

export function jobOverpay(jobAmount: number, paid: number) {
    return Math.max(0, Math.round(paid || 0) - Math.round(jobAmount || 0))
}

export function totalReceivable(
    jobs: {id: string; amount: number}[],
    rows: {jobId?: string; kind: 'in' | 'out'; amount: number}[],
) {
    return jobs.reduce((sum, job) => sum + jobDebt(job.amount, paidTowardJob(rows, job.id)), 0)
}

/** Incoming payment linked to a job cannot exceed remaining debt. */
export function paymentFitsJob(jobAmount: number, alreadyPaid: number, incoming: number) {
    const add = incomingPaid(incoming, 'in')
    if (!add) return false
    return add <= jobDebt(jobAmount, alreadyPaid)
}

export function periodChange(income: number, expense: number) {
    return Math.round(income || 0) - Math.round(expense || 0)
}