const TYRADEX_BASE_URL = 'https://tyradex.vercel.app/api/v1';

export interface Pokemon3DSprites {
    regular: string;
    shiny: string;
}

export interface TyradexPokemonResponse {
    sprites: Pokemon3DSprites;
    name: string;
    id: number;
}

export class ImageApiService {
    // Récupérer les sprites 3D d'un Pokémon depuis Tyradex
    static async get3DSprites(pokemonName: string): Promise<Pokemon3DSprites> {
        try {
            const response = await fetch(`${TYRADEX_BASE_URL}/pokemon/${pokemonName.toLowerCase()}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data: TyradexPokemonResponse = await response.json();
            
            if (!data?.sprites) {
                throw new Error('Sprites 3D non disponibles pour ce Pokémon');
            }
            
            return {
                regular: data.sprites.regular,
                shiny: data.sprites.shiny
            };
        } catch (error) {
            console.error(`Erreur lors de la récupération des sprites 3D pour ${pokemonName}:`, error);
            throw error;
        }
    }

    // Vérifier si les sprites 3D sont disponibles pour un Pokémon
    static async are3DSpritesAvailable(pokemonName: string): Promise<boolean> {
        try {
            await this.get3DSprites(pokemonName);
            return true;
        } catch {
            return false;
        }
    }

    // Récupérer l'URL de l'image 2D officielle depuis PokeAPI
    static get2DImageUrl(pokemonId: number): string {
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`;
    }

    // Récupérer l'URL de l'image 2D shiny depuis PokeAPI
    static get2DShinyImageUrl(pokemonId: number): string {
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${pokemonId}.png`;
    }
}