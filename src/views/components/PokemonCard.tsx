import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { PokemonController } from "../../controllers/PokemonController";
import { Pokemon } from "../../models/Pokemon";
import { styles } from "../../styles/ComponentsStyle/PokemonCardStyle";

interface Props {
    pokemon: Pokemon;
    onPress: (pokemon: Pokemon) => void;
}

export const PokemonCard: React.FC<Props> = ({ pokemon, onPress }) => {
    const { colors } = useTheme();

    return (
        <TouchableOpacity style={[styles.card, { backgroundColor: colors.card }]} onPress={() => onPress(pokemon)}>
            <Text style={[styles.id, { color: colors.textSecondary }]}>{PokemonController.formatPokemonId(pokemon.id)}</Text>

            <Image source={{ uri: pokemon.image }} style={styles.image} />

            <View style={[styles.graySection, { backgroundColor: colors.grayLight + "70" }]}>
                <Text style={[styles.name, { color: colors.text }]}>{PokemonController.formatPokemonName(pokemon.name)}</Text>
            </View>
        </TouchableOpacity>
    );
};
