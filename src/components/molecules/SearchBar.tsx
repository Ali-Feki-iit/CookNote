import React from "react"
import { Pressable } from "react-native"
import AtomInput from "@/components/atoms/AtomInput"
import AtomText from "@/components/atoms/AtomText"

type SearchBarProps = {
    value: string
    onChangeText: (text: string) => void
    placeholder?: string
}

function SearchBar(props: SearchBarProps) {
    const { value, onChangeText, placeholder = "Rechercher une recette ou un ingrédient..." } = props

    return (
        <AtomInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            autoCapitalize="none"
            autoCorrect={false}
            rightElement={
                value.length > 0 ? (
                    <Pressable onPress={() => onChangeText("")} hitSlop={8}>
                        <AtomText variant="label" muted>
                            ✕
                        </AtomText>
                    </Pressable>
                ) : null
            }
        />
    )
}

export default SearchBar