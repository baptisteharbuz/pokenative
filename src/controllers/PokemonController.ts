import { Pokemon, PokemonDetail, PokemonEvolution } from '../models/Pokemon';
import { PokemonApiService } from '../services/PokemonApiService';
import { ImageApiService } from '../services/ImageApiService';

export class PokemonController {
    // Récupérer tous les Pokémon avec noms français
    static async getAllPokemon(limit: number = 20, offset: number = 0): Promise<Pokemon[]> {
        try {
            const data = await PokemonApiService.getPokemonList(limit, offset);
            
            // Enrichir avec les noms français
            const pokemonWithFrenchNames = await Promise.all(
                data.results.map(async (pokemon, index) => {
                    const pokemonId = offset + index + 1;
                    let frenchName = pokemon.name;
                    
                    try {
                        const speciesData = await PokemonApiService.getPokemonSpecies(pokemonId);
                        const frenchNameObj = speciesData.names.find((name: any) => name.language.name === 'fr');
                        frenchName = frenchNameObj ? frenchNameObj.name : pokemon.name;
                    } catch (error) {
                        console.error(`Erreur nom français pour ${pokemon.name}:`, error);
                    }

                    return {
                        id: pokemonId,
                        name: frenchName,
                        url: pokemon.url,
                        image: ImageApiService.get2DImageUrl(pokemonId)
                    };
                })
            );

            return pokemonWithFrenchNames;
        } catch (error) {
            console.error('Erreur lors de la récupération des Pokémon:', error);
            throw error;
        }
    }

    // Récupérer un Pokémon par ID avec toutes ses informations traduites
    static async getPokemonById(id: number): Promise<PokemonDetail> {
        try {
            const pokemonDetail = await PokemonApiService.getPokemonDetail(id);
            
            // Enrichir avec les traductions françaises
            try {
                const speciesData = await PokemonApiService.getPokemonSpeciesByUrl(pokemonDetail.species.url);
                const frenchName = speciesData.names.find((name: any) => name.language.name === 'fr');
                
                // Types français
                const frenchTypes = await Promise.all(
                    pokemonDetail.types.map(async (type) => {
                        try {
                            const typeData = await PokemonApiService.getType(type.type.url);
                            const frenchName = typeData.names.find((name: any) => name.language.name === 'fr');
                            return frenchName ? frenchName.name : type.type.name;
                        } catch {
                            return type.type.name;
                        }
                    })
                );
                
                // Capacités françaises
                const frenchAbilities = await Promise.all(
                    pokemonDetail.abilities.map(async (ability) => {
                        try {
                            const abilityData = await PokemonApiService.getAbility(ability.ability.url);
                            const frenchName = abilityData.names.find((name: any) => name.language.name === 'fr');
                            return frenchName ? frenchName.name : ability.ability.name;
                        } catch {
                            return ability.ability.name;
                        }
                    })
                );
                
                return {
                    ...pokemonDetail,
                    frenchName: frenchName ? frenchName.name : pokemonDetail.name,
                    frenchTypes,
                    frenchAbilities,
                };
            } catch (error) {
                console.error('Erreur lors de la traduction:', error);
                return pokemonDetail;
            }
        } catch (error) {
            console.error('Erreur lors de la récupération du Pokémon:', error);
            throw error;
        }
    }

    // Récupérer les Pokémon d'une génération spécifique
    static async getPokemonByGeneration(generationId: number): Promise<Pokemon[]> {
        try {
            const generationData = await PokemonApiService.getGeneration(generationId);
            
            const pokemonPromises = generationData.pokemon_species.map(async (species: any) => {
                const pokemonId = parseInt(species.url.split('/').filter(Boolean).pop());
                
                // Récupérer le nom français
                let frenchName = species.name;
                try {
                    const speciesData = await PokemonApiService.getPokemonSpeciesByUrl(species.url);
                    const frenchNameObj = speciesData.names.find((name: any) => name.language.name === 'fr');
                    frenchName = frenchNameObj ? frenchNameObj.name : species.name;
                } catch (error) {
                    console.error(`Erreur nom français pour pokémon ${pokemonId}:`, error);
                }
                
                return {
                    id: pokemonId,
                    name: frenchName,
                    url: `https://pokeapi.co/api/v2/pokemon/${pokemonId}/`,
                    image: ImageApiService.get2DImageUrl(pokemonId)
                };
            });
            
            const pokemon = await Promise.all(pokemonPromises);
            return pokemon.sort((a, b) => a.id - b.id);
        } catch (error) {
            console.error('Erreur lors de la récupération des Pokémon par génération:', error);
            throw error;
        }
    }

    // Rechercher des Pokémon par nom
    static async searchPokemonByName(searchTerm: string, generationId?: number): Promise<Pokemon[]> {
        try {
            if (!searchTerm.trim()) {
                return [];
            }

            if (generationId) {
                const allPokemon = await this.getPokemonByGeneration(generationId);
                return this.filterPokemonByName(allPokemon, searchTerm);
            } else {
                // Recherche directe par nom dans l'API
                try {
                    const pokemonData = await PokemonApiService.getPokemonDetail(searchTerm.toLowerCase());
                    const speciesData = await PokemonApiService.getPokemonSpeciesByUrl(pokemonData.species.url);
                    const frenchName = speciesData.names.find((name: any) => name.language.name === 'fr');
                    
                    return [{
                        id: pokemonData.id,
                        name: frenchName ? frenchName.name : pokemonData.name,
                        url: `https://pokeapi.co/api/v2/pokemon/${pokemonData.id}/`,
                        image: ImageApiService.get2DImageUrl(pokemonData.id)
                    }];
                } catch {
                    // Si pas trouvé directement, chercher dans les premiers Pokémon
                    const allPokemon = await this.getAllPokemon(200, 0);
                    return this.filterPokemonByName(allPokemon, searchTerm);
                }
            }
        } catch (error) {
            console.error('Erreur lors de la recherche de Pokémon:', error);
            return [];
        }
    }

    // Récupérer les évolutions d'un Pokémon
    static async getPokemonEvolutions(speciesUrl: string): Promise<PokemonEvolution[]> {
        try {
            const speciesData = await PokemonApiService.getPokemonSpeciesByUrl(speciesUrl);
            const evolutionData = await PokemonApiService.getEvolutionChain(speciesData.evolution_chain.url);
            
            const evolutions: PokemonEvolution[] = [];
            
            const parseEvolutionChain = async (chain: any) => {
                if (chain.species) {
                    const pokemonId = parseInt(chain.species.url.split('/')[6]);
                    
                    let frenchName = chain.species.name;
                    try {
                        const speciesData = await PokemonApiService.getPokemonSpeciesByUrl(chain.species.url);
                        const frenchNameObj = speciesData.names.find((name: any) => name.language.name === 'fr');
                        frenchName = frenchNameObj ? frenchNameObj.name : chain.species.name;
                    } catch (error) {
                        console.error('Erreur nom français évolution:', error);
                    }
                    
                    evolutions.push({
                        id: pokemonId,
                        name: frenchName,
                        image: ImageApiService.get2DImageUrl(pokemonId)
                    });
                }

                if (chain.evolves_to && chain.evolves_to.length > 0) {
                    for (const evolution of chain.evolves_to) {
                        await parseEvolutionChain(evolution);
                    }
                }
            };

            await parseEvolutionChain(evolutionData.chain);
            return evolutions;
        } catch (error) {
            console.error('Erreur lors de la récupération des évolutions:', error);
            return [];
        }
    }

    // Récupérer la description d'un Pokémon
    static async getPokemonFlavorText(speciesUrl: string): Promise<string> {
        try {
            const speciesData = await PokemonApiService.getPokemonSpeciesByUrl(speciesUrl);
            
            // Chercher la description en français
            const frenchFlavorText = speciesData.flavor_text_entries.find(
                (entry: any) => entry.language.name === 'fr'
            );
            
            if (frenchFlavorText) {
                return frenchFlavorText.flavor_text.replace(/\f/g, ' ').replace(/\n/g, ' ').replace(/  +/g, ' ').trim();
            }
            
            // Si pas de français, prendre l'anglais
            const englishFlavorText = speciesData.flavor_text_entries.find(
                (entry: any) => entry.language.name === 'en'
            );
            
            return englishFlavorText ? englishFlavorText.flavor_text.replace(/\f/g, ' ').replace(/\n/g, ' ').replace(/  +/g, ' ').trim() : '';
        } catch (error) {
            console.error('Erreur lors de la récupération du flavor text:', error);
            return '';
        }
    }

    // Filtrer les Pokémon par nom (recherche locale)
    static filterPokemonByName(pokemonList: Pokemon[], searchTerm: string): Pokemon[] {
        return pokemonList.filter(pokemon =>
            pokemon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pokemon.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(searchTerm.toLowerCase())
        );
    }

    // Formater l'ID d'un Pokémon
    static formatPokemonId(id: number): string {
        return `#${String(id).padStart(3, '0')}`;
    }

    // Formater le nom d'un Pokémon
    static formatPokemonName(name: string): string {
        return name.charAt(0).toUpperCase() + name.slice(1);
    }
}