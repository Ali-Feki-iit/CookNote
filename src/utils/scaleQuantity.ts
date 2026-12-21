export function scaleQuantity(
    baseQuantity: number,
    baseServings: number,
    targetServings: number,
): number {
    if (baseServings <= 0 || targetServings <= 0) {
        return baseQuantity
    }
    const raw = (baseQuantity * targetServings) / baseServings
    return Math.round(raw * 10) / 10
}

export function formatQuantity(quantity: number): string {
    const rounded = Math.round(quantity * 10) / 10
    if (Number.isInteger(rounded)) {
        return String(rounded)
    }
    return rounded.toFixed(1)
}
