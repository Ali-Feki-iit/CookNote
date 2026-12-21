export type User = {
    id: string
    name: string
    email: string
    createdAt: string
}

export type StoredUser = User & {
    passwordHash: string
    salt: string
}

export type RegisterPayload = {
    name: string
    email: string
    password: string
}

export type LoginPayload = {
    email: string
    password: string
}
