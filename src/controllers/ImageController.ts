import { ImageApiService, Pokemon3DSprites } from '../services/ImageApiService';

export type ImageMode = '2d' | '3d-regular' | '3d-shiny';

export interface PokemonImageData {
    mode: ImageMode;
    currentUrl: string;
    sprites3D: Pokemon3DSprites | null;
    has3DSprites: boolean;
}

export class ImageController {
    // Initialiser les données d'image pour un Pokémon
    static async initializePokemonImages(pokemonId: number, pokemonName: string): Promise<PokemonImageData> {
        const defaultImageUrl = ImageApiService.get2DImageUrl(pokemonId);
        
        try {
            // Essayer de récupérer les sprites 3D
            const sprites3D = await ImageApiService.get3DSprites(pokemonName);
            
            return {
                mode: '2d',
                currentUrl: defaultImageUrl,
                sprites3D,
                has3DSprites: true
            };
        } catch (error) {
            // Pas de sprites 3D disponibles
            return {
                mode: '2d',
                currentUrl: defaultImageUrl,
                sprites3D: null,
                has3DSprites: false
            };
        }
    }

    // Changer le mode d'image et retourner la nouvelle URL
    static switchImageMode(currentData: PokemonImageData, pokemonId: number): PokemonImageData {
        if (!currentData.has3DSprites) {
            // Si pas de 3D disponible, rester en 2D
            return currentData;
        }

        let newMode: ImageMode;
        let newUrl: string;

        switch (currentData.mode) {
            case '2d':
                newMode = '3d-regular';
                newUrl = currentData.sprites3D?.regular || ImageApiService.get2DImageUrl(pokemonId);
                break;
            case '3d-regular':
                newMode = '3d-shiny';
                newUrl = currentData.sprites3D?.shiny || ImageApiService.get2DImageUrl(pokemonId);
                break;
            case '3d-shiny':
                newMode = '2d';
                newUrl = ImageApiService.get2DImageUrl(pokemonId);
                break;
            default:
                newMode = '2d';
                newUrl = ImageApiService.get2DImageUrl(pokemonId);
        }

        return {
            ...currentData,
            mode: newMode,
            currentUrl: newUrl
        };
    }

    // Obtenir le texte à afficher sur le bouton 3D
    static getButtonText(mode: ImageMode): string {
        switch (mode) {
            case '2d': return '3D';
            case '3d-regular': return '3D✨';
            case '3d-shiny': return '2D';
            default: return '3D';
        }
    }

    // Vérifier si un Pokémon peut avoir des images 3D (pas tous les Pokémon sont supportés)
    static async canHave3DImages(pokemonName: string): Promise<boolean> {
        return await ImageApiService.are3DSpritesAvailable(pokemonName);
    }

    // Obtenir l'URL d'image basée sur le mode actuel
    static getImageUrl(pokemonId: number, mode: ImageMode, sprites3D: Pokemon3DSprites | null): string {
        switch (mode) {
            case '3d-regular':
                return sprites3D?.regular || ImageApiService.get2DImageUrl(pokemonId);
            case '3d-shiny':
                return sprites3D?.shiny || ImageApiService.get2DImageUrl(pokemonId);
            case '2d':
            default:
                return ImageApiService.get2DImageUrl(pokemonId);
        }
    }

    // Précharger les images 3D en arrière-plan
    static async preload3DImages(pokemonName: string): Promise<Pokemon3DSprites | null> {
        try {
            return await ImageApiService.get3DSprites(pokemonName);
        } catch {
            return null;
        }
    }
}