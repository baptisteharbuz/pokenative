import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { PokemonController } from '../../controllers/PokemonController';
import { PokemonEvolution } from '../../models/Pokemon';
import { COLORS } from "../../utils/colors";
import { TYPOGRAPHY } from '../../utils/typography';

interface Props {
  evolution: PokemonEvolution;
  onPress: (evolutionId: number) => void;
}

export const EvolutionCard: React.FC<Props> = ({ evolution, onPress }) => {
  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => onPress(evolution.id)}
    >
      <Image 
        source={{ uri: evolution.image }} 
        style={styles.image} 
      />
      <Text style={styles.name}>
        {PokemonController.formatPokemonName(evolution.name)}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    borderRadius: 8,
    padding: 8,
  },
  image: {
    width: 70,
    height: 70,
    marginBottom: 4,
  },
  name: {
    ...TYPOGRAPHY.styles.cardSubtitle,
    color: '#333',
    textAlign: 'center',
  },
});