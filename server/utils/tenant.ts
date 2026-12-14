import {and, eq} from 'drizzle-orm'
import {useDb} from '../db'
import {clients, memberships, vehicles} from '../db/schema'

export async function assertClientInWorkshop(workshopId: string, clientId: string) {
    const db = await useDb()
    const [row] = await db.select({id: clients.id}).from(clients).where(and(
        eq(clients.id, clientId),
        eq(clients.workshopId, workshopId),
    )).limit(1)
    if (!row) throw createError({statusCode: 400, statusMessage: 'unknown_client'})
    return row
}

export async function assertVehicleInWorkshop(workshopId: string, vehicleId: string, clientId?: string) {
    const db = await useDb()
    const [row] = await db.select().from(vehicles).where(and(
        eq(vehicles.id, vehicleId),
        eq(vehicles.workshopId, workshopId),
    )).limit(1)
    if (!row) throw createError({statusCode: 400, statusMessage: 'unknown_vehicle'})
    if (clientId && row.clientId !== clientId) {
        throw createError({statusCode: 400, statusMessage: 'vehicle_client_mismatch'})
    }
    return row
}

export async function assertMemberInWorkshop(workshopId: string, userId: string) {
    const db = await useDb()
    const [row] = await db.select({id: memberships.id}).from(memberships).where(and(
        eq(memberships.workshopId, workshopId),
        eq(memberships.userId, userId),
    )).limit(1)
    if (!row) throw createError({statusCode: 400, statusMessage: 'unknown_assignee'})
    return row
}
