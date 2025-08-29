import { Ionicons } from "@expo/vector-icons";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, Modal, SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { PokemonController } from "../../controllers/PokemonController";
import { Pokemon } from "../../models/Pokemon";
import { styles } from "../../styles/ViewsStyle/PolemonListStyle";
import { COLORS, PRIMARY_RED } from "../../utils/theme";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { PokemonCard } from "../components/PokemonCard";
import { CloseIcon, MoonIcon, PokeballIcon, SearchIcon, SortIcon, SunIcon, TagIcon, TextFormatIcon } from "../icons/MainIcons";
import { PokemonDetailScreen } from "./PokemonDetailScreen";

export const PokemonListScreen: React.FC = () => {
    const { theme, colors, toggleTheme } = useTheme();
    const [pokemonList, setPokemonList] = useState<Pokemon[]>([]);
    const [filteredPokemon, setFilteredPokemon] = useState<Pokemon[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null);
    const [offset, setOffset] = useState(0);
    const [hasMoreData, setHasMoreData] = useState(true);
    const [sortBy, setSortBy] = useState<"id" | "name">("id");
    const [showSortMenu, setShowSortMenu] = useState(false);
    const [selectedGeneration, setSelectedGeneration] = useState<number | null>(null);
    const [searching, setSearching] = useState(false);

    const handleSearch = useCallback(async () => {
        if (searching) return;

        let filtered: Pokemon[];

        if (searchTerm !== "") {
            setSearching(true);
            try {
                filtered = await PokemonController.searchPokemonByName(searchTerm, selectedGeneration || undefined);
            } catch (error) {
                console.error("Erreur lors de la recherche:", error);
                filtered = PokemonController.filterPokemonByName(pokemonList, searchTerm);
            } finally {
                setSearching(false);
            }
        } else {
            filtered = pokemonList;
        }

        const sorted = [...filtered].sort((a, b) => {
            if (sortBy === "id") {
                return a.id - b.id;
            } else {
                return a.name.localeCompare(b.name);
            }
        });

        setFilteredPokemon(sorted);
    }, [searchTerm, pokemonList, sortBy, selectedGeneration, searching]);

    const loadPokemon = async (isLoadMore: boolean = false) => {
        try {
            if (isLoadMore) {
                setLoadingMore(true);
            } else {
                setLoading(true);
            }

            let pokemon: Pokemon[];

            if (selectedGeneration) {
                if (isLoadMore) {
                    setHasMoreData(false);
                    return;
                }
                pokemon = await PokemonController.getPokemonByGeneration(selectedGeneration);
                setHasMoreData(false);
            } else {
                const currentOffset = isLoadMore ? offset : 0;
                pokemon = await PokemonController.getAllPokemon(20, currentOffset);

                if (pokemon.length === 0 || currentOffset >= 1000) {
                    setHasMoreData(false);
                    return;
                }

                if (isLoadMore) {
                    setPokemonList((prev) => [...prev, ...pokemon]);
                    setOffset(currentOffset + 20);
                    return;
                } else {
                    setOffset(20);
                    setHasMoreData(true);
                }
            }

            setPokemonList(pokemon);
            setFilteredPokemon(pokemon);
        } catch (error) {
            Alert.alert("Erreur", "Impossible de charger les Pokémon");
            console.error("Erreur:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        loadPokemon();
    }, [selectedGeneration]);

    useEffect(() => {
        handleSearch();
    }, [handleSearch]);

    const handleGenerationChange = (generationId: number | null) => {
        setSelectedGeneration(generationId);
        setOffset(0);
        loadPokemon();
    };

    const handlePokemonPress = (pokemon: Pokemon) => {
        setSelectedPokemonId(pokemon.id);
    };

    const handleBackToList = () => {
        setSelectedPokemonId(null);
    };

    const handleNavigateToEvolution = (evolutionId: number) => {
        setSelectedPokemonId(evolutionId);
    };

    const handleNavigateToPrevious = () => {
        if (selectedPokemonId && selectedPokemonId > 1) {
            setSelectedPokemonId(selectedPokemonId - 1);
        }
    };

    const handleNavigateToNext = () => {
        if (selectedPokemonId && selectedPokemonId < 1000) {
            setSelectedPokemonId(selectedPokemonId + 1);
        }
    };

    const loadMorePokemon = () => {
        if (!loadingMore && hasMoreData && searchTerm === "" && selectedGeneration === null) {
            loadPokemon(true);
        }
    };

    const renderFooter = () => {
        if (!hasMoreData) {
            return (
                <View style={styles.footerContainer}>
                    <Text style={styles.footerText}>Tous les Pokémon ont été chargés !</Text>
                </View>
            );
        }

        if (loadingMore) {
            return (
                <View style={styles.footerContainer}>
                    <LoadingSpinner message="Chargement..." />
                </View>
            );
        }

        return null;
    };

    if (selectedPokemonId !== null) {
        return (
            <PokemonDetailScreen
                pokemonId={selectedPokemonId}
                onBack={handleBackToList}
                onNavigateToEvolution={handleNavigateToEvolution}
                onNavigateToPrevious={handleNavigateToPrevious}
                onNavigateToNext={handleNavigateToNext}
            />
        );
    }

    if (loading && !searching) {
        return <LoadingSpinner message="Chargement des Pokémon..." />;
    }

    return (
        <>
            <ExpoStatusBar style="light" backgroundColor={colors.primary} />
            <View style={[styles.containerWrapper, { backgroundColor: colors.primary }]}>
                <View style={[styles.header, { backgroundColor: colors.primary }]}>
                    <SafeAreaView style={styles.container}>
                        <View style={styles.headerTop}>
                            <View style={styles.titleContainer}>
                                <View style={styles.pokeballIcon}>
                                    <PokeballIcon size={28} color={COLORS.WHITE} />
                                </View>
                                <Text style={styles.title}>Pokédex</Text>
                            </View>
                        </View>
                        <View style={styles.searchRow}>
                            <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
                                <View style={styles.searchIcon}>
                                    <SearchIcon size={20} color={PRIMARY_RED} />
                                </View>
                                <TextInput
                                    style={[styles.searchInput, { color: colors.searchBarText }]}
                                    placeholder="Rechercher"
                                    placeholderTextColor={colors.searchBarPlaceholder}
                                    value={searchTerm}
                                    onChangeText={setSearchTerm}
                                />
                                {searchTerm.length > 0 && (
                                    <TouchableOpacity style={styles.clearButton} onPress={() => setSearchTerm("")}>
                                        <CloseIcon size={16} color={PRIMARY_RED} />
                                    </TouchableOpacity>
                                )}
                            </View>
                            <TouchableOpacity
                                style={[styles.themeButton, { backgroundColor: colors.surface }]}
                                onPress={toggleTheme}
                            >
                                {theme === "light" ? (
                                    <MoonIcon size={24} color={colors.primary} />
                                ) : (
                                    <SunIcon size={24} color={colors.primary} />
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.sortButton, { backgroundColor: colors.surface }]}
                                onPress={() => setShowSortMenu(true)}
                            >
                                {sortBy === "id" ? (
                                    <TagIcon size={24} color={colors.primary} />
                                ) : sortBy === "name" ? (
                                    <TextFormatIcon size={24} color={colors.primary} />
                                ) : (
                                    <SortIcon size={24} color={colors.primary} />
                                )}
                            </TouchableOpacity>
                        </View>
                    </SafeAreaView>

                    {/* Modal pour le menu de tri */}
                    <Modal
                        visible={showSortMenu}
                        transparent={true}
                        animationType="fade"
                        onRequestClose={() => setShowSortMenu(false)}
                    >
                        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowSortMenu(false)}>
                            <View style={styles.sortModal}>
                                <Text style={styles.sortModalTitle}>Trier par</Text>
                                <TouchableOpacity
                                    style={[styles.sortModalOption, sortBy === "id" && styles.sortModalOptionActive]}
                                    onPress={() => {
                                        setSortBy("id");
                                        setShowSortMenu(false);
                                    }}
                                >
                                    <Ionicons
                                        name={sortBy === "id" ? "checkmark-circle" : "radio-button-off"}
                                        size={20}
                                        color={sortBy === "id" ? PRIMARY_RED : "#666"}
                                    />
                                    <Text
                                        style={[styles.sortModalOptionText, sortBy === "id" && styles.sortModalOptionTextActive]}
                                    >
                                        Par numéro (ID)
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.sortModalOption, sortBy === "name" && styles.sortModalOptionActive]}
                                    onPress={() => {
                                        setSortBy("name");
                                        setShowSortMenu(false);
                                    }}
                                >
                                    <Ionicons
                                        name={sortBy === "name" ? "checkmark-circle" : "radio-button-off"}
                                        size={20}
                                        color={sortBy === "name" ? PRIMARY_RED : "#666"}
                                    />
                                    <Text
                                        style={[
                                            styles.sortModalOptionText,
                                            sortBy === "name" && styles.sortModalOptionTextActive,
                                        ]}
                                    >
                                        Par nom (A-Z)
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    </Modal>
                </View>

                <View style={[styles.listWrapper, { backgroundColor: colors.background }]}>
                    <FlatList
                        data={filteredPokemon}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => <PokemonCard pokemon={item} onPress={handlePokemonPress} />}
                        numColumns={2}
                        contentContainerStyle={styles.listContainer}
                        showsVerticalScrollIndicator={false}
                        onEndReached={loadMorePokemon}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={renderFooter}
                        bounces={true}
                        alwaysBounceVertical={true}
                        bouncesZoom={true}
                        decelerationRate="fast"
                    />
                </View>
            </View>

            {/* Boutons de génération - Overlay absolu */}
            <View style={styles.generationContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.generationScrollContent}
                >
                    <TouchableOpacity
                        style={[
                            styles.generationButton,
                            { backgroundColor: colors.surface },
                            selectedGeneration === null && { backgroundColor: colors.primary },
                        ]}
                        onPress={() => handleGenerationChange(null)}
                    >
                        <Text
                            style={[
                                styles.generationButtonText,
                                { color: colors.text },
                                selectedGeneration === null && { color: colors.white },
                            ]}
                        >
                            Tous
                        </Text>
                    </TouchableOpacity>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((gen) => (
                        <TouchableOpacity
                            key={gen}
                            style={[
                                styles.generationButton,
                                { backgroundColor: colors.surface },
                                selectedGeneration === gen && { backgroundColor: colors.primary },
                            ]}
                            onPress={() => handleGenerationChange(gen)}
                        >
                            <Text
                                style={[
                                    styles.generationButtonText,
                                    { color: colors.text },
                                    selectedGeneration === gen && { color: colors.white },
                                ]}
                            >
                                Gen {gen}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Overlay de recherche */}
            {searching && (
                <View style={styles.searchOverlay}>
                    <LoadingSpinner message="Recherche en cours..." />
                </View>
            )}
        </>
    );
};
