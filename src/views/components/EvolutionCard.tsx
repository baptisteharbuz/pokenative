import React from "react";
import { Image, Text, TouchableOpacity } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { PokemonController } from "../../controllers/PokemonController";
import { PokemonEvolution } from "../../models/Pokemon";
import { styles } from "../../styles/ComponentsStyle/EvolutionCardStyle";
import { getEvolutionImage } from "../../utils/imageUtils";

interface Props {
    evolution: PokemonEvolution;
    onPress: (evolutionId: number) => void;
}

export const EvolutionCard: React.FC<Props> = ({ evolution, onPress }) => {
    const { colors } = useTheme();

    return (
        <TouchableOpacity style={[styles.card, { backgroundColor: colors.card }]} onPress={() => onPress(evolution.id)}>
            <Image source={{ uri: getEvolutionImage(evolution) }} style={styles.image} />
            <Text style={[styles.name, { color: colors.text }]}>{PokemonController.formatPokemonName(evolution.name)}</Text>
        </TouchableOpacity>
    );
};
