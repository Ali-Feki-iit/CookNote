import QuickCrypto from "react-native-quick-crypto"

const PBKDF2_ITERATIONS = 10_000
const PBKDF2_KEYLEN = 32
const PBKDF2_DIGEST = "sha256"

export function generateSalt(): string {
    return QuickCrypto.randomBytes(16).toString("hex")
}

export function generateUserId(): string {
    return QuickCrypto.randomUUID()
}

export function hashPassword(password: string, salt: string): Promise<string> {
    return new Promise((resolve, reject) => {
        QuickCrypto.pbkdf2(
            password,
            salt,
            PBKDF2_ITERATIONS,
            PBKDF2_KEYLEN,
            PBKDF2_DIGEST,
            (err, derivedKey) => {
                if (err || !derivedKey) {
                    reject(err ?? new Error("Impossible de dériver le mot de passe."))
                    return
                }
                resolve(derivedKey.toString("hex"))
            },
        )
    })
}

export async function verifyPassword(
    password: string,
    salt: string,
    expectedHash: string,
): Promise<boolean> {
    const candidateHex = await hashPassword(password, salt)
    const candidateBuf = QuickCrypto.Buffer.from(candidateHex, "hex")
    const expectedBuf = QuickCrypto.Buffer.from(expectedHash, "hex")

    if (candidateBuf.length !== expectedBuf.length) {
        return false
    }

    return QuickCrypto.timingSafeEqual(candidateBuf, expectedBuf)
}
