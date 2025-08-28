import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import { Animated, FlatList, Image, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import { ImageController, PokemonImageData } from "../../controllers/ImageController";
import { PokemonController } from "../../controllers/PokemonController";
import { SoundController } from "../../controllers/SoundController";
import { PokemonDetail, PokemonEvolution } from "../../models/Pokemon";
import { styles } from "../../styles/ViewsStyle/PokemonDetailStyle";
import {
    animateTransition,
    contentPaddingTop,
    createPanResponder,
    getDeviceBorderRadius,
    pokemonImageSize,
} from "../../utils/animation";
import { loadPokemonWithStates } from "../../utils/loadingUtils";
import { getTypeColor } from "../../utils/theme";
import { formatStatName } from "../../utils/typeStats";
import { AnimatedStatBar } from "../components/AnimatedStatBar";
import { EvolutionCard } from "../components/EvolutionCard";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ChevronLeftIcon, ChevronRightIcon, HeightIcon, PokeballIcon, WeightIcon } from "../icons/MainIcons";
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
    const { colors } = useTheme();
    const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
    const [evolutions, setEvolutions] = useState<PokemonEvolution[]>([]);
    const [loading, setLoading] = useState(true);
    const [statsAnimated, setStatsAnimated] = useState(false);
    const [flavorText, setFlavorText] = useState<string>("");
    const [imageData, setImageData] = useState<PokemonImageData | null>(null);

    const insets = useSafeAreaInsets();
    const deviceBorderRadius = getDeviceBorderRadius(insets.top);
    const translateX = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(1)).current;
    const backgroundScale = useRef(new Animated.Value(1)).current;

    const handleAnimateTransition = (direction: "left" | "right", callback: () => void) => {
        animateTransition(translateX, opacity, direction, callback);
    };

    const panResponder = createPanResponder(
        translateX,
        opacity,
        backgroundScale,
        handleAnimateTransition,
        onNavigateToPrevious,
        onNavigateToNext,
        evolutions
    );

    useEffect(() => {
        const loadData = async () => {
            const result = await loadPokemonWithStates(pokemonId, {
                onLoadingStart: () => setLoading(true),
                onLoadingEnd: () => setLoading(false),
                onStatsAnimationStart: () => setStatsAnimated(true),
            });

            if (result) {
                setPokemon(result.pokemon);
                setEvolutions(result.evolutions);
                setFlavorText(result.flavorText);
                setImageData(result.imageData);
            }
        };

        loadData();
        translateX.setValue(0);
        opacity.setValue(1);
        setStatsAnimated(false);
        SoundController.initialize();
    }, [pokemonId, opacity, translateX]);

    const getCurrentImageSource = (): string => {
        if (!imageData || !pokemon) {
            return pokemon ? pokemon.sprites.other["official-artwork"].front_default : "";
        }
        return imageData.currentUrl;
    };

    const getImageButtonText = (): string => {
        if (!imageData) return "3D";
        return ImageController.getButtonText(imageData.mode);
    };

    const handleEvolutionPress = (evolutionId: number) => {
        if (evolutionId !== pokemonId) {
            onNavigateToEvolution(evolutionId);
        }
    };

    const handlePokemonImagePress = async () => {
        try {
            console.log(`🔊 Lecture du cri du Pokémon ${pokemon?.frenchName || pokemon?.name}`);
            await SoundController.playPokemonCry(pokemonId);
        } catch (error) {
            console.error("Erreur lors de la lecture du cri:", error);
        }
    };

    const handleImageModeToggle = () => {
        if (!imageData || !pokemon) return;

        console.log("Changement de mode image, mode actuel:", imageData.mode);
        const newImageData = ImageController.switchImageMode(imageData, pokemon.id);
        setImageData(newImageData);
        console.log("Nouveau mode image:", newImageData.mode);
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

                                <Text style={styles.pokemonId}>{PokemonController.formatPokemonId(pokemon.id)}</Text>
                            </View>

                            {/* Bouton 3D */}
                            <TouchableOpacity style={styles.threeDButton} onPress={handleImageModeToggle} activeOpacity={0.7}>
                                <Text style={styles.threeDButtonText}>{getImageButtonText()}</Text>
                            </TouchableOpacity>

                            <View style={styles.pokeballBackground}>
                                <PokeballIcon size={200} color={colors.logoBackground} />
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
                                <TouchableOpacity style={[styles.navArrow, styles.navArrowLeft]} onPress={onNavigateToPrevious}>
                                    <ChevronLeftIcon size={24} color={colors.white} />
                                </TouchableOpacity>
                            )}

                            {onNavigateToNext && (
                                <TouchableOpacity style={[styles.navArrow, styles.navArrowRight]} onPress={onNavigateToNext}>
                                    <ChevronRightIcon size={24} color={colors.white} />
                                </TouchableOpacity>
                            )}

                            {/* Contenu principal */}
                            <View
                                style={[
                                    styles.content,
                                    {
                                        backgroundColor: colors.surface,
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
                                                    borderRadius: deviceBorderRadius * 0.4,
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
                                    <Text style={[styles.sectionTitle, { color: backgroundColor }]}>À propos</Text>

                                    {/* Informations en ligne */}
                                    <View style={styles.aboutInfoRow}>
                                        <View style={styles.aboutInfoItem}>
                                            <View style={styles.aboutInfoValueRow}>
                                                <WeightIcon size={16} color={colors.textSecondary} />
                                                <Text style={[styles.aboutInfoValue, { color: colors.text, marginLeft: 6 }]}>
                                                    {(pokemon.weight / 10).toFixed(1)} kg
                                                </Text>
                                            </View>
                                            <Text style={[styles.aboutInfoLabel, { color: colors.textSecondary }]}>poids</Text>
                                        </View>

                                        <View style={[styles.aboutDivider, { backgroundColor: colors.grayLight }]} />

                                        <View style={styles.aboutInfoItem}>
                                            <View style={styles.aboutInfoValueRow}>
                                                <HeightIcon size={16} color={colors.textSecondary} />
                                                <Text style={[styles.aboutInfoValue, { color: colors.text, marginLeft: 6 }]}>
                                                    {(pokemon.height / 10).toFixed(1)} m
                                                </Text>
                                            </View>
                                            <Text style={[styles.aboutInfoLabel, { color: colors.textSecondary }]}>taille</Text>
                                        </View>

                                        <View style={[styles.aboutDivider, { backgroundColor: colors.grayLight }]} />

                                        <View style={styles.aboutInfoItem}>
                                            <Text style={[styles.aboutInfoValue, { color: colors.text }]}>
                                                {pokemon.frenchAbilities && pokemon.frenchAbilities[0]
                                                    ? pokemon.frenchAbilities[0]
                                                    : PokemonController.formatPokemonName(
                                                          pokemon.abilities[0]?.ability.name.replace("-", " ") || ""
                                                      )}
                                            </Text>
                                            <Text style={[styles.aboutInfoLabel, { color: colors.textSecondary }]}>attaque</Text>
                                        </View>
                                    </View>

                                    {/* Description */}
                                    {flavorText && <Text style={[styles.flavorText, { color: colors.text }]}>{flavorText}</Text>}
                                </View>

                                {/* Section Base Stats */}
                                <View style={styles.section}>
                                    <Text style={[styles.sectionTitle, { color: backgroundColor }]}>Base Stats</Text>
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
                                        <Text style={[styles.sectionTitle, { color: backgroundColor }]}>Évolutions</Text>
                                        <FlatList
                                            data={evolutions}
                                            keyExtractor={(item) => item.id.toString()}
                                            renderItem={({ item }) => (
                                                <EvolutionCard evolution={item} onPress={handleEvolutionPress} />
                                            )}
                                            ItemSeparatorComponent={() => {
                                                const isEevee = evolutions.some((evo) => evo.id === 133);
                                                if (isEevee) {
                                                    return null;
                                                }
                                                return (
                                                    <View style={styles.evolutionArrow}>
                                                        <ChevronRightIcon size={20} color={backgroundColor} />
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
