export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
    // Couleurs de base
    primary: string;
    background: string;
    surface: string;
    card: string;

    // Couleurs de texte
    text: string;
    textSecondary: string;
    textTertiary: string;

    // Couleurs système
    white: string;
    black: string;
    gray: string;
    grayLight: string;
    grayMedium: string;
    grayDark: string;

    // Couleurs spécifiques
    searchBarBackground: string;
    searchBarText: string;
    searchBarPlaceholder: string;
    iconDefault: string;
    iconActive: string;
    logoBackground: string;

    // Couleurs transparentes
    overlay: string;
    transparent: string;
}

export const LIGHT_THEME: ThemeColors = {
    primary: '#DC0A2D',
    background: '#f5f5f5',
    surface: '#ffffff',
    card: '#ffffff',

    text: '#1a1a1a',
    textSecondary: '#666666',
    textTertiary: '#999999',

    white: '#ffffff',
    black: '#000000',
    gray: '#808080',
    grayLight: '#cccccc',
    grayMedium: '#666666',
    grayDark: '#333333',

    searchBarBackground: '#ffffff',
    searchBarText: '#1a1a1a',
    searchBarPlaceholder: '#999999',
    iconDefault: '#666666',
    iconActive: '#DC0A2D',
    logoBackground: '#ffffff',

    overlay: 'rgba(0, 0, 0, 0.5)',
    transparent: 'transparent',
};

export const DARK_THEME: ThemeColors = {
    primary: '#DC0A2D',
    background: '#121212',
    surface: '#1e1e1e',
    card: '#2a2a2a',

    text: '#ffffff',
    textSecondary: '#bbbbbb',
    textTertiary: '#888888',

    white: '#ffffff',
    black: '#000000',
    gray: '#808080',
    grayLight: '#555555',
    grayMedium: '#aaaaaa',
    grayDark: '#cccccc',

    searchBarBackground: '#2a2a2a',
    searchBarText: '#ffffff',
    searchBarPlaceholder: '#888888',
    iconDefault: '#aaaaaa',
    iconActive: '#DC0A2D',
    logoBackground: '#000000',

    overlay: 'rgba(0, 0, 0, 0.7)',
    transparent: 'transparent',
};

export const getThemeColors = (mode: ThemeMode): ThemeColors => {
    return mode === 'dark' ? DARK_THEME : LIGHT_THEME;
};

// Couleurs de types Pokémon 
export const TYPE_COLORS = {
    normal: '#AAA67F',
    fire: '#F57D31',
    water: '#6493EB',
    electric: '#F9CF30',
    grass: '#74CB48',
    ice: '#9AD6DF',
    fighting: '#C12239',
    poison: '#A43E9E',
    ground: '#DEC16B',
    flying: '#A891EC',
    psychic: '#FB5584',
    bug: '#A7B723',
    rock: '#B69E31',
    ghost: '#70559B',
    dragon: '#7037FF',
    dark: '#75574C',
    steel: '#B7B9D0',
    fairy: '#E69EAC',
};

// Fonction pour obtenir la couleur d'un type
export const getTypeColor = (typeName: string): string => {
    const lowerTypeName = typeName.toLowerCase() as keyof typeof TYPE_COLORS;
    return TYPE_COLORS[lowerTypeName] || TYPE_COLORS.normal;
};

export const COLORS = {
    ...LIGHT_THEME,
    PRIMARY_RED: LIGHT_THEME.primary,
    WHITE: LIGHT_THEME.white,
    BLACK: LIGHT_THEME.black,
    GRAY_LIGHT: LIGHT_THEME.grayLight,
    GRAY_MEDIUM: LIGHT_THEME.grayMedium,
    GRAY_DARK: LIGHT_THEME.grayDark,
    BACKGROUND_LIGHT: LIGHT_THEME.background,
    TRANSPARENT: LIGHT_THEME.transparent,
};

export const PRIMARY_RED = LIGHT_THEME.primary;