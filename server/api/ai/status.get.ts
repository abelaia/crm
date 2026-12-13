import {gigachatConfigured} from '../../utils/gigachat'

export default defineEventHandler(() => ({
    configured: gigachatConfigured(),
    provider: 'GigaChat',
}))
