import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
    Alert,
    Animated,
    Dimensions,
    FlatList,
    Image,
    PanResponder,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ImageController, PokemonImageData } from "../../controllers/ImageController";
import { PokemonController } from "../../controllers/PokemonController";
import { SoundController } from "../../controllers/SoundController";
import { PokemonDetail, PokemonEvolution } from "../../models/Pokemon";
import { COLORS, PRIMARY_RED } from "../../utils/colors";
import { getTypeColor } from "../../utils/typeColors";
import { formatStatName } from "../../utils/typeStats";
import { TYPOGRAPHY } from "../../utils/typography";
import { AnimatedStatBar } from "../components/AnimatedStatBar";
import { EvolutionCard } from "../components/EvolutionCard";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ChevronLeftIcon } from "../icons/ChevronLeftIcon";
import { ChevronRightIcon } from "../icons/ChevronRightIcon";
import { PokeballIcon } from "../icons/PokeballIcon";

interface Props {
    pokemonId: number;
    onBack: () => void;
    onNavigateToEvolution: (evolutionId: number) => void;
    onNavigateToPrevious?: () => void;
    onNavigateToNext?: () => void;
}

export const PokemonDetailScreen: React.FC<Props> = ({
    pokemonId,
    onBack,
    onNavigateToEvolution,
    onNavigateToPrevious,
    onNavigateToNext,
}) => {
    const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
    const [nextPokemon, setNextPokemon] = useState<PokemonDetail | null>(null);
    const [evolutions, setEvolutions] = useState<PokemonEvolution[]>([]);
    const [loading, setLoading] = useState(true);
    const [statsAnimated, setStatsAnimated] = useState(false);
    const [flavorText, setFlavorText] = useState<string>("");
    const [nextFlavorText, setNextFlavorText] = useState<string>("");
    const [imageData, setImageData] = useState<PokemonImageData | null>(null);

    const screenWidth = Dimensions.get("window").width;
    const insets = useSafeAreaInsets();

    // Calculer la taille du Pokémon en fonction de la largeur d'écran
    const getPokemonImageSize = () => {
        if (screenWidth >= 400) return 250;
        if (screenWidth >= 350) return 220;
        return 180;
    };

    const pokemonImageSize = getPokemonImageSize();

    // Calculer le paddingTop de content en fonction de la taille de l'image
    const getContentPaddingTop = () => {
        const imageSizeRatio = pokemonImageSize / 200;
        return Math.round(60 + 40 * imageSizeRatio);
    };

    const contentPaddingTop = getContentPaddingTop();

    // Calculer le rayon de bordure basé sur les safe areas de l'appareil
    const getDeviceBorderRadius = () => {
        // iPhone 14 Pro/15 Pro (Dynamic Island) - insets.top >= 59
        if (insets.top >= 59) return 55;
        // iPhone XR/11/12/13/14 (Face ID standard) - insets.top >= 47
        if (insets.top >= 47) return 47;
        // iPhone X/XS/11 Pro (petites encoches) - insets.top >= 44
        if (insets.top >= 44) return 39;
        // Appareils sans encoche
        return 20;
    };

    const deviceBorderRadius = getDeviceBorderRadius();
    const translateX = useRef(new Animated.Value(0)).current;
    const nextTranslateX = useRef(new Animated.Value(screenWidth)).current;
    const opacity = useRef(new Animated.Value(1)).current;
    const backgroundScale = useRef(new Animated.Value(1)).current;
    const [isTransitioning, setIsTransitioning] = useState(false);

    const panResponder = PanResponder.create({
        onMoveShouldSetPanResponder: (evt, gestureState) => {
            // Ne pas activer le panResponder si le toucher commence dans la zone du header (haut de l'écran)
            const touchY = evt.nativeEvent.pageY;
            const headerHeight = 250; // Zone approximative du header
            if (touchY < headerHeight) {
                return false;
            }
            
            // Ne pas activer le panResponder si le toucher est dans la zone des évolutions
            // À partir de la moitié inférieure de l'écran approximativement
            const screenHeight = Dimensions.get("window").height;
            if (evolutions.length > 1 && touchY > screenHeight * 0.7) {
                return false;
            }
            
            return Math.abs(gestureState.dx) > Math.abs(gestureState.dy) && Math.abs(gestureState.dx) > 20;
        },
        onPanResponderMove: (evt, gestureState) => {
            translateX.setValue(gestureState.dx);
            const opacityValue = 1 - Math.abs(gestureState.dx) / (screenWidth * 0.5);
            opacity.setValue(Math.max(0.3, opacityValue));

            const scaleValue = 1 + Math.abs(gestureState.dx) / (screenWidth * 3);
            backgroundScale.setValue(Math.min(scaleValue, 1.1));
        },
        onPanResponderRelease: (evt, gestureState) => {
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

    const animateTransition = (direction: "left" | "right", callback: () => void) => {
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

    useEffect(() => {
        loadPokemonDetail();
        translateX.setValue(0);
        opacity.setValue(1);
        setStatsAnimated(false);
        SoundController.initialize();
    }, [pokemonId]);

    const initializeImages = async (pokemonId: number, pokemonName: string) => {
        try {
            const imageData = await ImageController.initializePokemonImages(pokemonId, pokemonName);
            setImageData(imageData);
        } catch (error) {
            console.error("Erreur lors de l'initialisation des images:", error);
        }
    };

    const toggle3DMode = () => {
        if (!imageData || !pokemon) return;
        
        console.log('Bouton 3D cliqué, mode actuel:', imageData.mode);
        const newImageData = ImageController.switchImageMode(imageData, pokemon.id);
        setImageData(newImageData);
        console.log('Nouveau mode:', newImageData.mode);
    };

    const getCurrentImageSource = (): string => {
        if (!imageData || !pokemon) {
            return pokemon ? pokemon.sprites.other["official-artwork"].front_default : '';
        }
        return imageData.currentUrl;
    };

    const get3DButtonText = (): string => {
        if (!imageData) return '3D';
        return ImageController.getButtonText(imageData.mode);
    };

    const loadPokemonDetail = async () => {
        try {
            setLoading(true);
            const pokemonDetail = await PokemonController.getPokemonById(pokemonId);
            setPokemon(pokemonDetail);

            const pokemonEvolutions = await PokemonController.getPokemonEvolutions(pokemonDetail.species.url);
            setEvolutions(pokemonEvolutions);

            try {
                const description = await PokemonController.getPokemonFlavorText(pokemonDetail.species.url);
                setFlavorText(description);
            } catch (error) {
                console.log("Erreur lors du chargement de la description:", error);
                setFlavorText("");
            }

            setTimeout(() => {
                setStatsAnimated(true);
            }, 50);

            // Initialiser les images (2D et 3D)
            await initializeImages(pokemonDetail.id, pokemonDetail.name);
        } catch (error) {
            Alert.alert("Erreur", "Impossible de charger les détails du Pokémon");
            console.error("Erreur:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleEvolutionPress = (evolutionId: number) => {
        // Naviguer vers l'évolution sélectionnée
        if (evolutionId !== pokemonId) {
            onNavigateToEvolution(evolutionId);
        }
    };

    const handlePokemonImagePress = () => {
        if (pokemon) {
            SoundController.playPokemonCry(pokemon.id);
        }
    };

    if (loading) {
        return <LoadingSpinner message="Chargement du Pokémon..." />;
    }

    if (!pokemon) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.errorText}>Pokémon non trouvé</Text>
            </SafeAreaView>
        );
    }

    const primaryType = pokemon.types[0]?.type.name || "normal";
    const backgroundColor = getTypeColor(primaryType);

    return (
        <>
            <ExpoStatusBar style="light" backgroundColor={backgroundColor} />
            <View style={[styles.container, { backgroundColor }]}>
                <Animated.View
                    style={[
                        styles.animatedContainer,
                        {
                            transform: [{ translateX }],
                            opacity,
                        },
                    ]}
                    {...panResponder.panHandlers}
                >
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        bounces={true}
                        bouncesZoom={true}
                        alwaysBounceVertical={true}
                        decelerationRate="fast"
                        scrollEventThrottle={16}
                    >
                        {/* Header avec couleur du type */}
                        <Animated.View
                            style={[
                                styles.header,
                                {
                                    backgroundColor,
                                    transform: [{ scale: backgroundScale }],
                                    paddingTop: insets.top + 10,
                                },
                            ]}
                        >
                            <View style={styles.headerTop}>
                                <TouchableOpacity style={styles.backButton} onPress={onBack}>
                                    <Text style={styles.backButtonText}>←</Text>
                                </TouchableOpacity>

                                <Text style={styles.pokemonName}>
                                    {pokemon.frenchName
                                        ? PokemonController.formatPokemonName(pokemon.frenchName)
                                        : PokemonController.formatPokemonName(pokemon.name)}
                                </Text>

                                <Text style={styles.pokemonId}>
                                    {PokemonController.formatPokemonId(pokemon.id)}
                                </Text>
                            </View>

                            {/* Bouton 3D */}
                            <TouchableOpacity 
                                style={styles.threeDButton} 
                                onPress={toggle3DMode}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.threeDButtonText}>
                                    {get3DButtonText()}
                                </Text>
                            </TouchableOpacity>


                            <View style={styles.pokeballBackground}>
                                <PokeballIcon size={200} color={COLORS.WHITE} />
                            </View>
                        </Animated.View>

                        {/* Container pour l'image et le contenu */}
                        <View style={styles.mainContentWrapper}>
                            <TouchableOpacity
                                style={styles.pokemonImageContainer}
                                onPress={handlePokemonImagePress}
                                activeOpacity={1}
                            >
                                <Image
                                    source={{
                                        uri: getCurrentImageSource(),
                                    }}
                                    style={[
                                        styles.pokemonImage,
                                        {
                                            width: pokemonImageSize,
                                            height: pokemonImageSize,
                                        },
                                    ]}
                                />
                            </TouchableOpacity>

                            {/* Flèches de navigation repositionnées */}
                            {onNavigateToPrevious && (
                                <TouchableOpacity
                                    style={[styles.navArrow, styles.navArrowLeft]}
                                    onPress={onNavigateToPrevious}
                                >
                                    <ChevronLeftIcon size={24} color={COLORS.WHITE} />
                                </TouchableOpacity>
                            )}

                            {onNavigateToNext && (
                                <TouchableOpacity
                                    style={[styles.navArrow, styles.navArrowRight]}
                                    onPress={onNavigateToNext}
                                >
                                    <ChevronRightIcon size={24} color={COLORS.WHITE} />
                                </TouchableOpacity>
                            )}

                            {/* Contenu principal */}
                            <View
                                style={[
                                    styles.content,
                                    {
                                        paddingBottom: Math.max(insets.bottom, 20),
                                        paddingTop: contentPaddingTop,
                                        borderRadius: deviceBorderRadius,
                                    },
                                ]}
                            >
                                {/* Types */}
                                <View style={styles.typesContainer}>
                                    {pokemon.types.map((type, index) => (
                                        <View
                                            key={index}
                                            style={[
                                                styles.typeTag,
                                                {
                                                    backgroundColor: getTypeColor(type.type.name),
                                                    borderRadius: deviceBorderRadius * 0.4, // Plus petit rayon pour les tags
                                                },
                                            ]}
                                        >
                                            <Text style={styles.typeText}>
                                                {pokemon.frenchTypes && pokemon.frenchTypes[index]
                                                    ? pokemon.frenchTypes[index]
                                                    : PokemonController.formatPokemonName(type.type.name)}
                                            </Text>
                                        </View>
                                    ))}
                                </View>

                                {/* Section About */}
                                <View style={styles.section}>
                                    <Text style={[styles.sectionTitle, { color: backgroundColor }]}>
                                        À propos
                                    </Text>

                                    {/* Informations en ligne */}
                                    <View style={styles.aboutInfoRow}>
                                        <View style={styles.aboutInfoItem}>
                                            {/* <Image
                                                    source={require("../../../assets/images/weight.svg")}
                                                    style={styles.aboutIcons}
                                                /> */}
                                            <Text style={styles.aboutInfoValue}>
                                                {(pokemon.weight / 10).toFixed(1)} kg
                                            </Text>
                                            <Text style={styles.aboutInfoLabel}>poids</Text>
                                        </View>

                                        <View style={styles.aboutDivider} />

                                        <View style={styles.aboutInfoItem}>
                                            {/* <View style={styles.aboutInfoIcon}>
                                                    <MaterialIcons name="height" size={24} color="#666" />
                                                </View> */}
                                            <Text style={styles.aboutInfoValue}>
                                                {(pokemon.height / 10).toFixed(1)} m
                                            </Text>
                                            <Text style={styles.aboutInfoLabel}>taille</Text>
                                        </View>

                                        <View style={styles.aboutDivider} />

                                        <View style={styles.aboutInfoItem}>
                                            <Text style={styles.aboutInfoValue}>
                                                {pokemon.frenchAbilities && pokemon.frenchAbilities[0]
                                                    ? pokemon.frenchAbilities[0]
                                                    : PokemonController.formatPokemonName(
                                                          pokemon.abilities[0]?.ability.name.replace(
                                                              "-",
                                                              " "
                                                          ) || ""
                                                      )}
                                            </Text>
                                            <Text style={styles.aboutInfoLabel}>attaque</Text>
                                        </View>
                                    </View>

                                    {/* Description */}
                                    {flavorText && <Text style={styles.flavorText}>{flavorText}</Text>}
                                </View>

                                {/* Section Base Stats */}
                                <View style={styles.section}>
                                    <Text style={[styles.sectionTitle, { color: backgroundColor }]}>
                                        Base Stats
                                    </Text>
                                    {pokemon.stats.map((stat, index) => (
                                        <AnimatedStatBar
                                            key={index}
                                            statName={formatStatName(stat.stat.name)}
                                            statValue={stat.base_stat}
                                            backgroundColor={backgroundColor}
                                            animated={statsAnimated}
                                            index={index}
                                        />
                                    ))}
                                </View>

                                {/* Évolutions */}
                                {evolutions.length > 1 && (
                                    <View style={styles.section}>
                                        <Text style={[styles.sectionTitle, { color: backgroundColor }]}>
                                            Évolutions
                                        </Text>
                                        <FlatList
                                            data={evolutions}
                                            keyExtractor={(item) => item.id.toString()}
                                            renderItem={({ item }) => (
                                                <EvolutionCard
                                                    evolution={item}
                                                    onPress={handleEvolutionPress}
                                                />
                                            )}
                                            ItemSeparatorComponent={() => {
                                                // Pas de flèche pour Évoli (ID 133) car ses évolutions sont par pierres
                                                const isEevee = evolutions.some(evo => evo.id === 133);
                                                if (isEevee) {
                                                    return null;
                                                }
                                                return (
                                                    <View style={styles.evolutionArrow}>
                                                        <ChevronRightIcon 
                                                            size={20} 
                                                            color={backgroundColor} 
                                                        />
                                                    </View>
                                                );
                                            }}
                                            horizontal
                                            showsHorizontalScrollIndicator={false}
                                            contentContainerStyle={styles.evolutionsContainer}
                                            decelerationRate="fast"
                                            scrollEventThrottle={16}
                                            pagingEnabled={false}
                                            snapToAlignment="center"
                                            snapToInterval={undefined}
                                        />
                                    </View>
                                )}
                            </View>
                        </View>
                    </ScrollView>
                </Animated.View>
                
            </View>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    animatedContainer: {
        flex: 1,
    },
    header: {
        paddingBottom: 20,
        paddingHorizontal: 30,
        position: "relative",
    },
    headerTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    backButton: {
        padding: 5,
    },
    backButtonText: {
        color: COLORS.WHITE,
        fontSize: 24,
    },
    pokemonName: {
        ...TYPOGRAPHY.styles.pokemonName,
        color: COLORS.WHITE,
        flex: 1,
        marginLeft: 5,
    },
    pokemonId: {
        ...TYPOGRAPHY.styles.pokemonId,
        color: COLORS.WHITE,
    },
    navArrow: {
        position: "absolute",
        top: -50,
        width: 40,
        height: 40,
        justifyContent: "center",
        alignItems: "center",
        zIndex: 10,
    },
    navArrowLeft: {
        left: 20,
    },
    navArrowRight: {
        right: 20,
    },
    navArrowText: {
        color: COLORS.WHITE,
        fontSize: 24,
        fontWeight: "bold",
    },
    pokeballBackground: {
        position: "absolute",
        color: COLORS.WHITE,
        top: 20,
        right: 20,
        opacity: 0.1,
        zIndex: 0,
    },
    pokeballIcon: {
        // width: 200,
        // height: 200,
        opacity: 0.5,
    },
    mainContentWrapper: {
        position: "relative",
        marginTop: 80,
    },
    pokemonImageContainer: {
        position: "absolute",
        top: -120,
        left: 0,
        right: 0,
        alignItems: "center",
        zIndex: 10,
        elevation: 10,
    },
    pokemonImage: {
        width: 180,
        height: 180,
    },
    content: {
        backgroundColor: COLORS.WHITE,
        borderRadius: 30,
        padding: 20,
        paddingTop: 100,
        // minHeight: 500,
        flex: 1,
        margin: 5,
    },
    typesContainer: {
        flexDirection: "row",
        justifyContent: "center",
        marginBottom: 20,
    },
    typeTag: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginHorizontal: 5,
    },
    typeText: {
        color: COLORS.WHITE,
        fontWeight: "bold",
        fontSize: 14,
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        ...TYPOGRAPHY.styles.sectionTitle,
        marginBottom: 20,
        textAlign: "center",
    },
    aboutInfoRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        marginBottom: 20,
    },
    aboutInfoItem: {
        flex: 1,
        alignItems: "center",
    },
    aboutInfoIcon: {
        marginBottom: 8,
        justifyContent: "center",
        alignItems: "center",
    },
    aboutInfoValue: {
        // fontSize: 16,
        // fontWeight: "bold",
        // color: "#333",
        marginBottom: 4,
    },
    aboutInfoLabel: {
        fontSize: 12,
        color: "#666",
    },
    aboutDivider: {
        width: 1,
        height: 40,
        backgroundColor: "#e0e0e0",
    },
    flavorText: {
        ...TYPOGRAPHY.styles.bodySmall,
        color: "#333",
        textAlign: "center",
    },
    errorText: {
        fontSize: 18,
        color: PRIMARY_RED,
        textAlign: "center",
        marginTop: 50,
    },
    evolutionsContainer: {
        alignItems: "center",
        paddingHorizontal: 10,
    },
    evolutionArrow: {
        alignSelf: "center",
        marginHorizontal: 8,
    },
    threeDButton: {
        backgroundColor: "rgba(255, 255, 255, 0.2)",
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 16,
        alignSelf: "center",
        marginBottom: 30,
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.3)",
        zIndex: 1000,
    },
    threeDButtonText: {
        ...TYPOGRAPHY.styles.button,
        color: COLORS.WHITE,
        textAlign: "center",
    },
});
