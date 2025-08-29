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

    // Obtenir l'URL d'image 2D officielle par ID
    static get2DImageUrl(pokemonId: number): string {
        return ImageApiService.get2DImageUrl(pokemonId);
    }

    // Obtenir l'URL d'image 2D shiny par ID
    // static get2DShinyImageUrl(pokemonId: number): string {
    //     return ImageApiService.get2DShinyImageUrl(pokemonId);
    // }

    // Obtenir l'image d'une évolution avec fallback
    static getEvolutionImage(evolution: any): string {
        return evolution.image || this.get2DImageUrl(evolution.id);
    }

    // Obtenir une image sécurisée avec fallback
    static getSafeImageUrl(primaryUrl: string, pokemonId: number): string {
        return primaryUrl || this.get2DImageUrl(pokemonId);
    }

}