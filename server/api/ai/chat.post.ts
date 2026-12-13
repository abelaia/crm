import {gigachatChat, gigachatConfigured, parseAssistantPayload} from '../../utils/gigachat'

const hits = new Map<string, {n: number; t: number}>()

function rateLimit(ip: string) {
    const now = Date.now()
    const row = hits.get(ip)
    if (!row || now - row.t > 10 * 60_000) {
        hits.set(ip, {n: 1, t: now})
        return
    }
    row.n += 1
    if (row.n > 30) throw createError({statusCode: 429, statusMessage: 'too_many_attempts'})
}

export default defineEventHandler(async (event) => {
    if (!gigachatConfigured()) {
        throw createError({statusCode: 503, statusMessage: 'gigachat_not_configured'})
    }
    rateLimit(getRequestIP(event, {xForwardedFor: true}) || 'local')
    const body = await readBody(event) as {prompt?: string; context?: string}
    const prompt = String(body.prompt || '').trim().slice(0, 2000)
    const context = String(body.context || '').trim().slice(0, 4000)
    if (!prompt) throw createError({statusCode: 400, statusMessage: 'invalid_input'})

    const system = [
        'Ты помощник мастера автоателье в программе «Наряд».',
        'Отвечай по-русски коротко. Не придумывай платежи, списания и публикации.',
        'Не утверждай, что уже записал деньги или отправил сообщение.',
        'Верни JSON: {"reply":"...","draftJob":null|{"title":"","amount":0,"due":"YYYY-MM-DD","materials":""},"draftMessage":null|"текст клиенту"}.',
        'Черновик заказа предлагай только если пользователь явно просит записать работу.',
        context ? `Контекст кабинета (без зарплат и закупок): ${context}` : '',
    ].filter(Boolean).join(' ')

    const raw = await gigachatChat([
        {role: 'system', content: system},
        {role: 'user', content: prompt},
    ])
    const parsed = parseAssistantPayload(raw)
    return {
        ...parsed,
        executed: false,
        note: 'Платежи, списания и сообщения не выполняются без кнопки мастера.',
    }
})
