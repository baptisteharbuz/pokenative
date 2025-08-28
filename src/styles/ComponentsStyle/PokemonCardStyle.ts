import { StyleSheet } from "react-native";
import { TYPOGRAPHY } from "../../utils/typography";

export const styles = StyleSheet.create({
    card: {
        flex: 1,
        margin: 8,
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 0,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 3,
        alignItems: "center",
        overflow: 'hidden',
    },
    image: {
        width: 120,
        height: 120,
        marginTop: 30,
        marginBottom: -40,
        zIndex: 2,
    },
    graySection: {
        width: '100%',
        height: '50%',
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 40,
        paddingBottom: 8,
        paddingHorizontal: 8,
        borderRadius: 12,
    },
    info: {
        alignItems: "center",
    },
    id: {
        ...TYPOGRAPHY.styles.caption,
        position: 'absolute',
        top: 8,
        right: 12,
        zIndex: 1,
    },
    name: {
        ...TYPOGRAPHY.styles.cardTitle,
    },
});
