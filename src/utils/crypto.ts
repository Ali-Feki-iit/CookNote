import { sha256 } from "js-sha256"

export function generateSalt(): string {
    const entropy = `${Date.now()}-${Math.random()}-${Math.random()}`
    return sha256(entropy).slice(0, 32)
}

export function generateUserId(): string {
    const entropy = `${Date.now()}-${Math.random()}-${Math.random()}`
    const hex = sha256(entropy)
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`
}

export function hashPassword(password: string, salt: string): string {
    return sha256(`${salt}:${password}`)
}

export function verifyPassword(
    password: string,
    salt: string,
    expectedHash: string,
): boolean {
    const candidate = hashPassword(password, salt)
    if (candidate.length !== expectedHash.length) {
        return false
    }
    let diff = 0
    for (let i = 0; i < candidate.length; i += 1) {
        diff |= candidate.charCodeAt(i) ^ expectedHash.charCodeAt(i)
    }
    return diff === 0
}
