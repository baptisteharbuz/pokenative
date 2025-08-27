export interface Pokemon {
    id: number;
    name: string;
    url: string;
    image: string;
    evolutions?: PokemonEvolution[];
}

export interface PokemonEvolution {
    id: number;
    name: string;
    image: string;
}

export interface PokemonDetail {
    id: number;
    name: string;
    height: number;
    weight: number;
    types: PokemonType[];
    stats: PokemonStat[];
    sprites: PokemonSprites;
    abilities: PokemonAbility[];
    species: {
        url: string;
    };
    // Données en français (ajoutées par nos controllers)
    frenchName?: string;
    frenchTypes?: string[];
    frenchAbilities?: string[];
}

export interface PokemonType {
    type: {
        name: string;
        url: string;
    };
};

export interface PokemonStat {
    base_stat: number;
    stat: {
        name: string;
    };
};
export interface PokemonSprites {
    other: {
        'official-artwork': {
            front_default: string;
        };
    };
};

export interface PokemonAbility {
    ability: {
        name: string;
        url: string;
    };
};