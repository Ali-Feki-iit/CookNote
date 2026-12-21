import React from "react"
import { Pressable, StyleSheet, View } from "react-native"
import AtomText from "@/components/atoms/AtomText"
import { useTheme } from "@/theme/ThemeContext"

type RatingStarsProps = {
    rating: number
    onChange?: (nextRating: number) => void
    size?: number
}

const STARS = [1, 2, 3, 4, 5] as const

function RatingStars(props: RatingStarsProps) {
    const { rating, onChange, size = 24 } = props
    const { colors } = useTheme()

    return (
        <View style={styles.row}>
            {STARS.map((star) => {
                const filled = star <= rating
                const content = (
                    <AtomText
                        style={{
                            fontSize: size,
                            lineHeight: size + 4,
                            color: filled ? colors.warning : colors.border,
                        }}
                    >
                        {filled ? "★" : "☆"}
                    </AtomText>
                )

                if (!onChange) {
                    return <View key={star}>{content}</View>
                }

                return (
                    <Pressable key={star} onPress={() => onChange(star)} hitSlop={6}>
                        {content}
                    </Pressable>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        gap: 4,
        alignItems: "center",
    },
})

export default RatingStars