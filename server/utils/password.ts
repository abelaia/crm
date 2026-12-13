import {randomBytes, scrypt, timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'

const scryptAsync = promisify(scrypt)

export async function hashPassword(plain: string) {
    const salt = randomBytes(16).toString('hex')
    const derived = (await scryptAsync(plain, salt, 64)) as Buffer
    return `${salt}:${derived.toString('hex')}`
}

export async function verifyPassword(plain: string, stored: string) {
    const [salt, hex] = stored.split(':')
    if (!salt || !hex) return false
    const derived = (await scryptAsync(plain, salt, 64)) as Buffer
    const expected = Buffer.from(hex, 'hex')
    if (derived.length !== expected.length) return false
    return timingSafeEqual(derived, expected)
}
