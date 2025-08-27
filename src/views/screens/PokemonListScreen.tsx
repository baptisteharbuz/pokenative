import { Ionicons } from '@expo/vector-icons';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from "react";
import { Alert, FlatList, Modal, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { PokemonController } from "../../controllers/PokemonController";
import { Pokemon } from "../../models/Pokemon";
import { COLORS, PRIMARY_RED } from "../../utils/colors";
import { TYPOGRAPHY } from "../../utils/typography";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { PokemonCard } from "../components/PokemonCard";
import { CloseIcon } from "../icons/CloseIcon";
import { PokeballIcon } from "../icons/PokeballIcon";
import { SearchIcon } from "../icons/SearchIcon";
import { SortIcon } from "../icons/SortIcon";
import { TagIcon } from "../icons/TagIcon";
import { TextFormatIcon } from "../icons/TextFormatIcon";
import { PokemonDetailScreen } from "./PokemonDetailScreen";

export const PokemonListScreen: React.FC = () => {
    const [pokemonList, setPokemonList] = useState<Pokemon[]>([]);
    const [filteredPokemon, setFilteredPokemon] = useState<Pokemon[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null);
    const [offset, setOffset] = useState(0);
    const [hasMoreData, setHasMoreData] = useState(true);
    const [sortBy, setSortBy] = useState<'id' | 'name'>('id');
    const [showSortMenu, setShowSortMenu] = useState(false);
    const [selectedGeneration, setSelectedGeneration] = useState<number | null>(null);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        loadPokemon();
    }, [selectedGeneration]);

    useEffect(() => {
        handleSearch();
    }, [searchTerm, pokemonList, sortBy]);

    const handleSearch = async () => {
        if (searching) return; // Éviter les recherches multiples
        
        let filtered: Pokemon[];
        
        if (searchTerm !== "") {
            // Recherche dans tous les Pokémon, pas seulement ceux chargés
            setSearching(true);
            try {
                filtered = await PokemonController.searchPokemonByName(searchTerm, selectedGeneration || undefined);
            } catch (error) {
                console.error('Erreur lors de la recherche:', error);
                filtered = PokemonController.filterPokemonByName(pokemonList, searchTerm); // Fallback
            } finally {
                setSearching(false);
            }
        } else {
            // Pas de recherche, utiliser la liste actuelle
            filtered = pokemonList;
        }
        
        // Tri
        const sorted = [...filtered].sort((a, b) => {
            if (sortBy === 'id') {
                return a.id - b.id;
            } else {
                return a.name.localeCompare(b.name);
            }
        });
        
        setFilteredPokemon(sorted);
    };

    const loadPokemon = async (isLoadMore: boolean = false) => {
        try {
            if (isLoadMore) {
                setLoadingMore(true);
            } else {
                setLoading(true);
            }
            
            let pokemon: Pokemon[];
            
            if (selectedGeneration) {
                // Charger les Pokémon d'une génération spécifique
                if (isLoadMore) {
                    // Les générations chargent tous les Pokémon d'un coup, pas de pagination
                    setHasMoreData(false);
                    return;
                }
                pokemon = await PokemonController.getPokemonByGeneration(selectedGeneration);
                setHasMoreData(false); // Pas de pagination pour les générations
            } else {
                // Charger tous les Pokémon avec pagination
                const currentOffset = isLoadMore ? offset : 0;
                pokemon = await PokemonController.getAllPokemon(20, currentOffset);
                
                if (pokemon.length === 0 || currentOffset >= 1000) {
                    setHasMoreData(false);
                    return;
                }
                
                if (isLoadMore) {
                    setPokemonList(prev => [...prev, ...pokemon]);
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
        if (selectedPokemonId && selectedPokemonId < 1000) { // Limite raisonnable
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
            <ExpoStatusBar style="light" backgroundColor={PRIMARY_RED} />
            <View style={styles.containerWrapper}>
                <View style={styles.header}>
                    <SafeAreaView style={styles.container}>
                        <View style={styles.headerTop}>
                            <View style={styles.titleContainer}>
                                <View style={styles.pokeballIcon}>
                                    <PokeballIcon size={28} color={COLORS.WHITE}/>
                                </View>
                                <Text style={styles.title}>Pokédex</Text>
                            </View>
                        </View>
                        <View style={styles.searchRow}>
                            <View style={styles.searchContainer}>
                                <View style={styles.searchIcon}>
                                    <SearchIcon size={20} color={PRIMARY_RED} />
                                </View>
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Rechercher"
                                    placeholderTextColor="#999"
                                    value={searchTerm}
                                    onChangeText={setSearchTerm}
                                />
                                {searchTerm.length > 0 && (
                                    <TouchableOpacity
                                        style={styles.clearButton}
                                        onPress={() => setSearchTerm("")}
                                    >
                                        <CloseIcon size={16} color={PRIMARY_RED} />
                                    </TouchableOpacity>
                                )}
                            </View>
                            <TouchableOpacity
                                style={styles.sortButton}
                                onPress={() => setShowSortMenu(true)}
                            >
                                {sortBy === 'id' ? (
                                    <TagIcon size={24} color={PRIMARY_RED} />
                                ) : sortBy === 'name' ? (
                                    <TextFormatIcon size={24} color={PRIMARY_RED} />
                                ) : (
                                    <SortIcon size={24} color={PRIMARY_RED} />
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
                        <TouchableOpacity
                            style={styles.modalOverlay}
                            activeOpacity={1}
                            onPress={() => setShowSortMenu(false)}
                        >
                            <View style={styles.sortModal}>
                                <Text style={styles.sortModalTitle}>Trier par</Text>
                                <TouchableOpacity
                                    style={[styles.sortModalOption, sortBy === 'id' && styles.sortModalOptionActive]}
                                    onPress={() => {
                                        setSortBy('id');
                                        setShowSortMenu(false);
                                    }}
                                >
                                    <Ionicons 
                                        name={sortBy === 'id' ? 'checkmark-circle' : 'radio-button-off'} 
                                        size={20} 
                                        color={sortBy === 'id' ? PRIMARY_RED : '#666'} 
                                    />
                                    <Text style={[styles.sortModalOptionText, sortBy === 'id' && styles.sortModalOptionTextActive]}>
                                        Par numéro (ID)
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.sortModalOption, sortBy === 'name' && styles.sortModalOptionActive]}
                                    onPress={() => {
                                        setSortBy('name');
                                        setShowSortMenu(false);
                                    }}
                                >
                                    <Ionicons 
                                        name={sortBy === 'name' ? 'checkmark-circle' : 'radio-button-off'} 
                                        size={20} 
                                        color={sortBy === 'name' ? PRIMARY_RED : '#666'} 
                                    />
                                    <Text style={[styles.sortModalOptionText, sortBy === 'name' && styles.sortModalOptionTextActive]}>
                                        Par nom (A-Z)
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    </Modal>
                </View>

                <View style={styles.listWrapper}>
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
                        style={[styles.generationButton, selectedGeneration === null && styles.generationButtonActive]}
                        onPress={() => handleGenerationChange(null)}
                    >
                        <Text style={[styles.generationButtonText, selectedGeneration === null && styles.generationButtonTextActive]}>
                            Tous
                        </Text>
                    </TouchableOpacity>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((gen) => (
                        <TouchableOpacity
                            key={gen}
                            style={[styles.generationButton, selectedGeneration === gen && styles.generationButtonActive]}
                            onPress={() => handleGenerationChange(gen)}
                        >
                            <Text style={[styles.generationButtonText, selectedGeneration === gen && styles.generationButtonTextActive]}>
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

const styles = StyleSheet.create({
    containerWrapper: {
        flex: 1,
        backgroundColor: PRIMARY_RED,
    },
    container: {
        paddingTop: 0,
    },
    header: {
        backgroundColor: PRIMARY_RED,
        paddingTop: 60,
        marginBottom: 40,
        paddingBottom: 20,
        paddingHorizontal: 20,
        position: 'relative',
        zIndex: 100,
    },
    title: {
        ...TYPOGRAPHY.styles.heading,
        color: COLORS.WHITE,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    searchContainer: {
        position: 'relative',
        backgroundColor: COLORS.WHITE,
        borderRadius: 25,
        flex: 1,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    searchIcon: {
        position: 'absolute',
        left: 16,
        top: 12,
        zIndex: 1,
    },
    searchInput: {
        paddingLeft: 50,
        paddingRight: 45,
        paddingVertical: 12,
        color: "#333",
        backgroundColor: 'transparent',
        flex: 1,
    },
    clearButton: {
        position: 'absolute',
        right: 16,
        top: '50%',
        transform: [{ translateY: -12 }],
        padding: 4,
        zIndex: 1,
    },
    listWrapper: {
        flex: 1,
        backgroundColor: COLORS.WHITE,
    },
    listContainer: {
        padding: 16,
    },
    footerContainer: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    footerText: {
        ...TYPOGRAPHY.styles.body,
        color: '#666',
        fontStyle: 'italic',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pokeballIcon: {
        marginRight: 8,
    },
    sortButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: COLORS.WHITE,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sortModal: {
        backgroundColor: COLORS.WHITE,
        borderRadius: 12,
        padding: 20,
        margin: 20,
        minWidth: 250,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
    },
    sortModalTitle: {
        ...TYPOGRAPHY.styles.subtitle,
        color: '#333',
        marginBottom: 15,
        textAlign: 'center',
    },
    sortModalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginBottom: 8,
    },
    sortModalOptionActive: {
        backgroundColor: 'rgba(220, 10, 45, 0.1)',
    },
    sortModalOptionText: {
        ...TYPOGRAPHY.styles.body,
        color: '#333',
        marginLeft: 12,
    },
    sortModalOptionTextActive: {
        color: PRIMARY_RED,
        fontWeight: '600',
    },
    generationContainer: {
        position: 'absolute',
        top: 160,
        left: 0,
        right: 0,
        backgroundColor: PRIMARY_RED,
        paddingVertical: 10,
        paddingHorizontal: 0,
        zIndex: 1001,
        elevation: 10,
    },
    generationScrollContent: {
        paddingHorizontal: 20,
        gap: 10,
    },
    generationButton: {
        backgroundColor: COLORS.WHITE,
        borderRadius: 20,
        paddingVertical: 7,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: 'rgba(0, 0, 0, 0.1)',
        elevation: 2,
        position: 'relative',
        zIndex: 1002,
    },
    generationButtonActive: {
        backgroundColor: COLORS.WHITE,
        borderColor: PRIMARY_RED,
        borderWidth: 2,
    },
    generationButtonText: {
        ...TYPOGRAPHY.styles.button,
        color: COLORS.GRAY_MEDIUM,
        textAlign: 'center',
    },
    generationButtonTextActive: {
        color: PRIMARY_RED,
        fontWeight: 'bold',
    },
    searchOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        zIndex: 2000,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
