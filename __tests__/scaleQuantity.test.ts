import { formatQuantity, scaleQuantity } from "@/utils/scaleQuantity"

describe("scaleQuantity", () => {
    it("returns the same quantity when baseServings equals targetServings", () => {
        expect(scaleQuantity(200, 2, 2)).toBe(200)
    })

    it("scales integer quantities proportionally", () => {
        expect(scaleQuantity(200, 2, 4)).toBe(400)
        expect(scaleQuantity(100, 4, 2)).toBe(50)
    })

    it("rounds decimal results to 1 decimal place", () => {
        expect(scaleQuantity(100, 3, 2)).toBe(66.7)
        expect(scaleQuantity(1, 3, 1)).toBe(0.3)
    })

    it("returns baseQuantity for invalid servings (<= 0)", () => {
        expect(scaleQuantity(150, 0, 2)).toBe(150)
        expect(scaleQuantity(150, 2, 0)).toBe(150)
        expect(scaleQuantity(150, -1, 3)).toBe(150)
    })
})

describe("formatQuantity", () => {
    it("formats integers without .0", () => {
        expect(formatQuantity(2)).toBe("2")
        expect(formatQuantity(2.0)).toBe("2")
        expect(formatQuantity(200)).toBe("200")
    })

    it("formats fractional numbers with 1 decimal place", () => {
        expect(formatQuantity(1.5)).toBe("1.5")
        expect(formatQuantity(66.66)).toBe("66.7")
    })
})
