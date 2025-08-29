import {
    Animated,
    Dimensions,
    PanResponder
} from "react-native";
import { useRef } from "react";

const screenWidth = Dimensions.get("window").width;

// Calcul de la taille d'image responsive
const getPokemonImageSize = () => {
    if (screenWidth >= 400) return 250;
    if (screenWidth >= 350) return 220;
    return 180;
};

export const pokemonImageSize = getPokemonImageSize();

// Calculer le paddingTop de content en fonction de la taille de l'image
const getContentPaddingTop = () => {
    const imageSizeRatio = pokemonImageSize / 200;
    return Math.round(60 + 40 * imageSizeRatio);
};

export const contentPaddingTop = getContentPaddingTop();

// Calculer le rayon de bordure basé sur les safe areas de l'appareil
export const getDeviceBorderRadius = (insetTop: number) => {
    // iPhone 14 Pro/15 Pro (Dynamic Island) - insets.top >= 59
    if (insetTop >= 59) return 55;
    // iPhone XR/11/12/13/14 (Face ID standard) - insets.top >= 47
    if (insetTop >= 47) return 47;
    // iPhone X/XS/11 Pro (petites encoches) - insets.top >= 44
    if (insetTop >= 44) return 39;
    // Appareils sans encoche
    return 20;
};

// Animation de transition pour la navigation entre Pokémons
export const animateTransition = (
    translateX: Animated.Value,
    opacity: Animated.Value,
    direction: "left" | "right",
    callback: () => void
) => {
    const targetX = direction === "left" ? -screenWidth : screenWidth;

    Animated.parallel([
        Animated.timing(translateX, {
            toValue: targetX,
            duration: 300,
            useNativeDriver: true,
        }),
        Animated.timing(opacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }),
    ]).start(() => {
        translateX.setValue(direction === "left" ? screenWidth : -screenWidth);
        opacity.setValue(0);

        callback();

        Animated.parallel([
            Animated.timing(translateX, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start();
    });
};

// Création du PanResponder pour les gestes de swipe
export const createPanResponder = (
    translateX: Animated.Value,
    opacity: Animated.Value,
    backgroundScale: Animated.Value,
    animateTransition: (direction: "left" | "right", callback: () => void) => void,
    onNavigateToPrevious?: () => void,
    onNavigateToNext?: () => void,
    evolutions?: any[]
) => {
    return PanResponder.create({
        onMoveShouldSetPanResponder: (evt, gestureState) => {
            const touchY = evt.nativeEvent.pageY;
            const headerHeight = 250;
            if (touchY < headerHeight) {
                return false;
            }

            const screenHeight = Dimensions.get("window").height;
            if (evolutions && evolutions.length > 1 && touchY > screenHeight * 0.7) {
                return false;
            }

            return Math.abs(gestureState.dx) > Math.abs(gestureState.dy) && Math.abs(gestureState.dx) > 20;
        },
        onPanResponderMove: (_, gestureState) => {
            translateX.setValue(gestureState.dx);
            const opacityValue = 1 - Math.abs(gestureState.dx) / (screenWidth * 0.5);
            opacity.setValue(Math.max(0.3, opacityValue));

            const scaleValue = 1 + Math.abs(gestureState.dx) / (screenWidth * 3);
            backgroundScale.setValue(Math.min(scaleValue, 1.1));
        },
        onPanResponderRelease: (_, gestureState) => {
            const swipeThreshold = screenWidth * 0.25;

            if (gestureState.dx > swipeThreshold && onNavigateToPrevious) {
                animateTransition("right", onNavigateToPrevious);
            } else if (gestureState.dx < -swipeThreshold && onNavigateToNext) {
                animateTransition("left", onNavigateToNext);
            } else {
                Animated.parallel([
                    Animated.spring(translateX, {
                        toValue: 0,
                        useNativeDriver: true,
                    }),
                    Animated.spring(opacity, {
                        toValue: 1,
                        useNativeDriver: true,
                    }),
                    Animated.spring(backgroundScale, {
                        toValue: 1,
                        useNativeDriver: true,
                    }),
                ]).start();
            }
        },
    });
};

// Hook custom pour les animations des barres de statistiques Pokemon
export const useStatBarAnimations = () => {
    const widthAnim = useRef(new Animated.Value(0)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;

    return { widthAnim, opacityAnim };
};

// Démarrer l'animation d'une barre de statistiques
export const animateStatBar = (
    widthAnim: Animated.Value,
    opacityAnim: Animated.Value,
    statValue: number,
    index: number
) => {
    Animated.parallel([
        Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 300,
            delay: index * 100,
            useNativeDriver: true,
        }),
        Animated.timing(widthAnim, {
            toValue: Math.min((statValue / 150) * 100, 100),
            duration: 800,
            delay: index * 100,
            useNativeDriver: false,
        }),
    ]).start();
};

// Réinitialiser l'animation d'une barre de statistiques
export const resetStatBarAnimation = (
    widthAnim: Animated.Value,
    opacityAnim: Animated.Value
) => {
    widthAnim.setValue(0);
    opacityAnim.setValue(0);
};

// Calculer le pourcentage de largeur d'une stat (max 150 = 100%)
export const calculateStatPercentage = (statValue: number): number => {
    return Math.min((statValue / 150) * 100, 100);
};

// Créer l'interpolation de largeur pour une barre de stat
export const createStatBarWidthInterpolation = (widthAnim: Animated.Value) => {
    return widthAnim.interpolate({
        inputRange: [0, 100],
        outputRange: ["0%", "100%"],
        extrapolate: "clamp",
    });
};