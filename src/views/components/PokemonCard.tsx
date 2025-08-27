import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { PokemonController } from "../../controllers/PokemonController";
import { Pokemon } from "../../models/Pokemon";
import { TYPOGRAPHY } from "../../utils/typography";

interface Props {
    pokemon: Pokemon;
    onPress: (pokemon: Pokemon) => void;
}

export const PokemonCard: React.FC<Props> = ({ pokemon, onPress }) => {
    return (
        <TouchableOpacity style={styles.card} onPress={() => onPress(pokemon)}>
            <Text style={styles.id}>{PokemonController.formatPokemonId(pokemon.id)}</Text>

            <Image source={{ uri: pokemon.image }} style={styles.image} />
            <View style={styles.info}>
                <Text style={styles.name}>{PokemonController.formatPokemonName(pokemon.name)}</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        margin: 8,
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 3,
        alignItems: "center",
    },
    image: {
        width: 80,
        height: 80,
        marginBottom: 8,
    },
    info: {
        alignItems: "center",
    },
    id: {
        ...TYPOGRAPHY.styles.caption,
        textAlign: 'right',
        marginBottom: 4,
    },
    name: {
        ...TYPOGRAPHY.styles.cardTitle,
    },
});
