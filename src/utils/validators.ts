const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateName(name: string): string | null {
    const trimmed = name.trim()
    if (trimmed.length < 2) {
        return "Le nom doit contenir au moins 2 caractères."
    }
    return null
}

export function validateEmail(email: string): string | null {
    const trimmed = email.trim()
    if (!trimmed) {
        return "L'email est requis."
    }
    if (!EMAIL_REGEX.test(trimmed)) {
        return "Format d'email invalide."
    }
    return null
}

export function validatePassword(password: string): string | null {
    if (password.length < 8) {
        return "Le mot de passe doit contenir au moins 8 caractères."
    }
    return null
}

export function validatePasswordConfirm(password: string, confirm: string): string | null {
    if (!confirm) {
        return "Veuillez confirmer le mot de passe."
    }
    if (password !== confirm) {
        return "Les mots de passe ne correspondent pas."
    }
    return null
}
