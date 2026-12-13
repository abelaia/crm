import {describe, expect, it} from 'vitest'
import {parseAssistantPayload} from '../server/utils/gigachat'

describe('gigachat payload', () => {
    it('reads json draft without executing money', () => {
        const parsed = parseAssistantPayload('Конечно {"reply":"Черновик готов","draftJob":{"title":"Руль","amount":12000},"draftMessage":null}')
        expect(parsed.reply).toContain('Черновик')
        expect(parsed.draftJob?.title).toBe('Руль')
        expect(parsed.draftJob?.amount).toBe(12000)
    })

    it('keeps plain text when json is missing', () => {
        const parsed = parseAssistantPayload('Сегодня три выдачи.')
        expect(parsed.reply).toBe('Сегодня три выдачи.')
        expect(parsed.draftJob).toBeNull()
    })
})
