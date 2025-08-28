import { StyleSheet } from "react-native";
import { COLORS, PRIMARY_RED } from "../../utils/theme";
import { TYPOGRAPHY } from "../../utils/typography";

export const styles = StyleSheet.create({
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
        marginBottom: 4,
    },
    aboutInfoValueRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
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
