import { TextStyle } from 'react-native';

// Configuration de la font principale
export const FONT_FAMILY = 'Poppins';

// Styles de typographie centralisés
export const TYPOGRAPHY = {
  // Tailles de font
  sizes: {
    xs: 10,
    sm: 12,
    base: 14,
    lg: 16,
    xl: 18,
    xxl: 20,
    title: 24,
    heading: 28,
    hero: 32,
  },

  // Poids des fonts
  weights: {
    light: '300' as TextStyle['fontWeight'],
    normal: '400' as TextStyle['fontWeight'],
    medium: '500' as TextStyle['fontWeight'],
    semibold: '600' as TextStyle['fontWeight'],
    bold: '700' as TextStyle['fontWeight'],
    extrabold: '800' as TextStyle['fontWeight'],
  },

  // Styles de texte prédéfinis avec Poppins
  styles: {
    // Titres
    hero: {
      fontFamily: FONT_FAMILY,
      fontSize: 32,
      fontWeight: '800' as TextStyle['fontWeight'],
      lineHeight: 40,
    },
    heading: {
      fontFamily: FONT_FAMILY,
      fontSize: 28,
      fontWeight: '700' as TextStyle['fontWeight'],
      lineHeight: 36,
    },
    title: {
      fontFamily: FONT_FAMILY,
      fontSize: 24,
      fontWeight: '600' as TextStyle['fontWeight'],
      lineHeight: 32,
    },
    subtitle: {
      fontFamily: FONT_FAMILY,
      fontSize: 18,
      fontWeight: '600' as TextStyle['fontWeight'],
      lineHeight: 26,
    },

    // Corps de texte
    body: {
      fontFamily: FONT_FAMILY,
      fontSize: 16,
      fontWeight: '400' as TextStyle['fontWeight'],
      lineHeight: 24,
    },
    bodyMedium: {
      fontFamily: FONT_FAMILY,
      fontSize: 16,
      fontWeight: '500' as TextStyle['fontWeight'],
      lineHeight: 24,
    },
    bodySmall: {
      fontFamily: FONT_FAMILY,
      fontSize: 14,
      fontWeight: '400' as TextStyle['fontWeight'],
      lineHeight: 20,
    },

    // Textes spéciaux
    caption: {
      fontFamily: FONT_FAMILY,
      fontSize: 12,
      fontWeight: '400' as TextStyle['fontWeight'],
      lineHeight: 18,
    },
    overline: {
      fontFamily: FONT_FAMILY,
      fontSize: 10,
      fontWeight: '500' as TextStyle['fontWeight'],
      lineHeight: 16,
      letterSpacing: 0.5,
    },
    button: {
      fontFamily: FONT_FAMILY,
      fontSize: 14,
      fontWeight: '600' as TextStyle['fontWeight'],
      lineHeight: 20,
    },

    // Styles spécifiques à l'app Pokémon
    pokemonName: {
      fontFamily: FONT_FAMILY,
      fontSize: 24,
      fontWeight: '700' as TextStyle['fontWeight'],
      lineHeight: 32,
    },
    pokemonId: {
      fontFamily: FONT_FAMILY,
      fontSize: 18,
      fontWeight: '700' as TextStyle['fontWeight'],
      lineHeight: 26,
    },
    sectionTitle: {
      fontFamily: FONT_FAMILY,
      fontSize: 18,
      fontWeight: '700' as TextStyle['fontWeight'],
      lineHeight: 26,
    },
    cardTitle: {
      fontFamily: FONT_FAMILY,
      fontSize: 16,
      fontWeight: '600' as TextStyle['fontWeight'],
      lineHeight: 24,
    },
    cardSubtitle: {
      fontFamily: FONT_FAMILY,
      fontSize: 10,
      fontWeight: '500' as TextStyle['fontWeight'],
      lineHeight: 16,
    },
  }
} as const;

// Helper pour créer rapidement un style avec Poppins
export const createTextStyle = (
  fontSize: number,
  fontWeight: TextStyle['fontWeight'] = '400',
  additionalProps?: Partial<TextStyle>
): TextStyle => ({
  fontFamily: FONT_FAMILY,
  fontSize,
  fontWeight,
  ...additionalProps,
});