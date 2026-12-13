import {describe, expect, it} from 'vitest'
import {parseVoiceDraft, resolveClientHint} from '../app/utils/voiceDraft'

describe('stage 8 voice draft', () => {
    it('fills an editable draft without posting a payment', () => {
        const draft = parseVoiceDraft(
            'Запиши Андрея на пятницу к десяти, BMW X5, перетяжка руля чёрной наппой, двенадцать тысяч, предоплата три тысячи',
        )
        expect(draft.clientHint).toBe('Андрея')
        expect(draft.hour).toBe(10)
        expect(draft.amount).toBeGreaterThan(0)
        expect(draft.needsConfirmPayment).toBe(true)
        expect(draft.title.toLowerCase()).toContain('рул')
    })

    it('asks to choose when two Andrey exist', () => {
        const {needsChoice, matches} = resolveClientHint([
            {id: '1', name: 'Андрей Соколов'},
            {id: '2', name: 'Андрей Петров'},
        ], 'Андрея')
        expect(matches.length).toBe(2)
        expect(needsChoice).toBe(true)
    })
})
