import { StyleSheet } from "react-native";
import { COLORS } from "../../utils/theme";
import { TYPOGRAPHY } from "../../utils/typography";

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: COLORS.background,
    },
    spinnerContainer: {
        marginBottom: 20,
    },
    text: {
        ...TYPOGRAPHY.styles.body,
        marginTop: 10,
        color: COLORS.text,
    },
});
