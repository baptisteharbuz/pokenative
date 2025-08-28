import { Alert } from "react-native";
import { ImageController, PokemonImageData } from "../controllers/ImageController";
import { PokemonController } from "../controllers/PokemonController";
import { PokemonDetail, PokemonEvolution } from "../models/Pokemon";

export interface PokemonLoadResult {
    pokemon: PokemonDetail;
    evolutions: PokemonEvolution[];
    flavorText: string;
    imageData: PokemonImageData | null;
}

// Charger les détails complets d'un Pokémon avec évolutions et description
export const loadPokemonComplete = async (pokemonId: number): Promise<PokemonLoadResult | null> => {
    try {
        const pokemon = await PokemonController.getPokemonById(pokemonId);
        const evolutions = await PokemonController.getPokemonEvolutions(pokemon.species.url);
        const flavorText = await loadFlavorText(pokemon.species.url);
        const imageData = await initializeImageData(pokemon.id, pokemon.name);

        return {
            pokemon,
            evolutions,
            flavorText,
            imageData
        };
    } catch (error) {
        Alert.alert("Erreur", "Impossible de charger les détails du Pokémon");
        console.error("Erreur:", error);
        return null;
    }
};

// Charger uniquement la description (flavor text) avec gestion d'erreur
export const loadFlavorText = async (speciesUrl: string): Promise<string> => {
    try {
        return await PokemonController.getPokemonFlavorText(speciesUrl);
    } catch (error) {
        console.log("Erreur lors du chargement de la description:", error);
        return "";
    }
};

// Initialiser les données d'image avec gestion d'erreur
export const initializeImageData = async (pokemonId: number, pokemonName: string): Promise<PokemonImageData | null> => {
    try {
        return await ImageController.initializePokemonImages(pokemonId, pokemonName);
    } catch (error) {
        console.error("Erreur lors de l'initialisation des images:", error);
        return null;
    }
};

// Charger les évolutions avec gestion d'erreur
export const loadEvolutions = async (speciesUrl: string): Promise<PokemonEvolution[]> => {
    try {
        return await PokemonController.getPokemonEvolutions(speciesUrl);
    } catch (error) {
        console.error("Erreur lors du chargement des évolutions:", error);
        return [];
    }
};

// Gestionnaire d'états de loading avec callbacks
export interface LoadingStateHandlers {
    onLoadingStart: () => void;
    onLoadingEnd: () => void;
    onStatsAnimationStart: () => void;
}

export const handleLoadingStates = (handlers: LoadingStateHandlers) => {
    handlers.onLoadingStart();

    // Démarrer l'animation des stats après un délai
    setTimeout(() => {
        handlers.onStatsAnimationStart();
    }, 50);

    return () => handlers.onLoadingEnd();
};

// Charger un Pokémon avec gestion complète des états
export const loadPokemonWithStates = async (
    pokemonId: number,
    handlers: LoadingStateHandlers
): Promise<PokemonLoadResult | null> => {
    const endLoading = handleLoadingStates(handlers);

    try {
        const result = await loadPokemonComplete(pokemonId);
        return result;
    } finally {
        endLoading();
    }
};