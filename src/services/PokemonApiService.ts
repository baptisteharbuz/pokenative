import { PokemonListResponse } from "../models/ApiResponse";
import { PokemonDetail } from "../models/Pokemon";

const BASE_URL = 'https://pokeapi.co/api/v2';

export class PokemonApiService {
    // Récupérer la liste des Pokémon avec pagination
    static async getPokemonList(limit: number = 20, offset: number = 0): Promise<PokemonListResponse> {
        try {
            const response = await fetch(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erreur lors de la récupération de la liste des Pokémon:', error);
            throw error;
        }
    }

    // Récupérer les détails d'un Pokémon par ID ou nom
    static async getPokemonDetail(id: number | string): Promise<PokemonDetail> {
        try {
            const response = await fetch(`${BASE_URL}/pokemon/${id}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erreur lors de la récupération du Pokémon:', error);
            throw error;
        }
    }

    // Récupérer les informations d'espèce (noms, descriptions, évolutions)
    static async getPokemonSpecies(id: number): Promise<any> {
        try {
            const response = await fetch(`${BASE_URL}/pokemon-species/${id}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erreur lors de la récupération de l\'espèce:', error);
            throw error;
        }
    }

    // Récupérer les informations d'espèce par URL
    static async getPokemonSpeciesByUrl(url: string): Promise<any> {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erreur lors de la récupération de l\'espèce par URL:', error);
            throw error;
        }
    }

    // Récupérer la chaîne d'évolution
    static async getEvolutionChain(url: string): Promise<any> {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erreur lors de la récupération de la chaîne d\'évolution:', error);
            throw error;
        }
    }

    // Récupérer les informations d'une génération
    static async getGeneration(generationId: number): Promise<any> {
        try {
            const response = await fetch(`${BASE_URL}/generation/${generationId}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erreur lors de la récupération de la génération:', error);
            throw error;
        }
    }

    // Récupérer les informations d'un type
    static async getType(typeUrl: string): Promise<any> {
        try {
            const response = await fetch(typeUrl);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erreur lors de la récupération du type:', error);
            throw error;
        }
    }

    // Récupérer les informations d'une capacité
    static async getAbility(abilityUrl: string): Promise<any> {
        try {
            const response = await fetch(abilityUrl);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erreur lors de la récupération de la capacité:', error);
            throw error;
        }
    }
}