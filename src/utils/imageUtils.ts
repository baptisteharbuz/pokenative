import { ImageController, ImageMode, PokemonImageData } from "../controllers/ImageController";
import { PokemonDetail, PokemonEvolution } from "../models/Pokemon";

// Obtenir l'URL de l'image actuelle d'un Pokémon selon le mode
export const getCurrentImageSource = (imageData: PokemonImageData | null, pokemon: PokemonDetail | null): string => {
    if (!imageData || !pokemon) {
        return pokemon ? pokemon.sprites.other["official-artwork"].front_default : '';
    }
    return imageData.currentUrl;
};

// Obtenir le texte à afficher sur le bouton de changement d'image
export const getImageButtonText = (imageData: PokemonImageData | null): string => {
    if (!imageData) return '3D';
    return ImageController.getButtonText(imageData.mode);
};

// Basculer le mode d'image et retourner les nouvelles données
export const toggleImageMode = (imageData: PokemonImageData | null, pokemonId: number): PokemonImageData | null => {
    if (!imageData) return null;
    
    console.log('Changement de mode image, mode actuel:', imageData.mode);
    const newImageData = ImageController.switchImageMode(imageData, pokemonId);
    console.log('Nouveau mode image:', newImageData.mode);
    return newImageData;
};

// Obtenir l'image d'une évolution avec fallback
export const getEvolutionImage = (evolution: PokemonEvolution): string => {
    return ImageController.getEvolutionImage(evolution);
};

// Obtenir une image sécurisée avec fallback
export const getSafeImageUrl = (primaryUrl: string, pokemonId: number): string => {
    return ImageController.getSafeImageUrl(primaryUrl, pokemonId);
};

// Interface pour les données d'image complètes
export interface ImageDisplayData {
    currentUrl: string;
    buttonText: string;
    mode: ImageMode;
    canToggle: boolean;
}

// Obtenir toutes les données d'affichage d'image
export const getImageDisplayData = (imageData: PokemonImageData | null, pokemon: PokemonDetail | null): ImageDisplayData => {
    const currentUrl = getCurrentImageSource(imageData, pokemon);
    const buttonText = getImageButtonText(imageData);
    const mode = imageData?.mode || '2d';
    const canToggle = imageData?.has3DSprites || false;

    return {
        currentUrl,
        buttonText,
        mode,
        canToggle
    };
};

// Gestionnaire de changement d'image avec callback
export interface ImageChangeHandler {
    onImageModeChange: (newImageData: PokemonImageData) => void;
    onImageError?: (error: Error) => void;
}

// Gérer le changement d'image avec callbacks
export const handleImageModeToggle = (
    imageData: PokemonImageData | null,
    pokemonId: number,
    handlers: ImageChangeHandler
): void => {
    try {
        const newImageData = toggleImageMode(imageData, pokemonId);
        if (newImageData) {
            handlers.onImageModeChange(newImageData);
        }
    } catch (error) {
        if (handlers.onImageError) {
            handlers.onImageError(error as Error);
        }
        console.error('Erreur lors du changement de mode image:', error);
    }
};