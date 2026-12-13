import {requireActor} from '../../utils/session'

export default defineEventHandler(async (event) => {
    const actor = await requireActor(event)
    return {
        user: {id: actor.user.id, email: actor.user.email, name: actor.user.name},
        workshop: {id: actor.workshop.id, name: actor.workshop.name, isDemo: actor.workshop.isDemo},
        role: actor.membership.role,
        canFinance: actor.membership.canFinance,
    }
})
