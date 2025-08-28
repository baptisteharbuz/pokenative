import { StyleSheet } from "react-native";
import { COLORS } from "../../utils/theme";
import { TYPOGRAPHY } from "../../utils/typography";

export const styles = StyleSheet.create({
    card: {
        alignItems: 'center',
        borderRadius: 8,
        padding: 8,
    },
    image: {
        width: 70,
        height: 70,
        marginBottom: 4,
    },
    name: {
        ...TYPOGRAPHY.styles.cardSubtitle,
        color: COLORS.text,
        textAlign: 'center',
    },
});