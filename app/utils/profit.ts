export interface JobCosts {
    materials: number
    labor: number
    contractors: number
    other: number
}

export function emptyCosts(): JobCosts {
    return {materials: 0, labor: 0, contractors: 0, other: 0}
}

export function grossProfit(amount: number, costs: JobCosts) {
    const spent = costs.materials + costs.labor + contractorsSafe(costs) + costs.other
    return amount - spent
}

function contractorsSafe(costs: JobCosts) {
    return costs.contractors
}

export function marginPercent(amount: number, costs: JobCosts) {
    if (!amount) return 0
    return Math.round((grossProfit(amount, costs) / amount) * 1000) / 10
}

export function jobEconomics(amount: number, paid: number, costs: JobCosts) {
    return {
        amount,
        paid,
        receivable: Math.max(0, amount - paid),
        profit: grossProfit(amount, costs),
        margin: marginPercent(amount, costs),
    }
}
