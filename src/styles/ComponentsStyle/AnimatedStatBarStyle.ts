import { StyleSheet } from "react-native";
import { COLORS } from "../../utils/theme";
import { TYPOGRAPHY } from "../../utils/typography";

export const styles = StyleSheet.create({
    statRow: {
        justifyContent: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        paddingHorizontal: 0,
    },
    statName: {
        ...TYPOGRAPHY.styles.caption,
        fontWeight: 'bold',
        width: 50,
        textAlign: 'right',
    },
    divider: {
        width: 1,
        height: '100%',
        backgroundColor: COLORS.grayLight,
        marginHorizontal: 15,
    },
    statValue: {
        ...TYPOGRAPHY.styles.caption,
        width: 50,
        color: COLORS.text,
        fontWeight: 'normal',
        textAlign: 'left',
    },
    statBarContainer: {
        flex: 1,
        height: 10,
        backgroundColor: COLORS.grayLight,
        borderRadius: 10,
        overflow: 'hidden',
    },
    statBar: {
        height: '100%',
        borderRadius: 10,
    },
});