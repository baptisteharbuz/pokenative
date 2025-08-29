import React, { useEffect } from "react";
import { Animated, Text, View } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { styles } from "../../styles/ComponentsStyle/AnimatedStatBarStyle";
import { useStatBarAnimations, animateStatBar, resetStatBarAnimation, createStatBarWidthInterpolation } from "../../utils/animation";
interface Props {
    statName: string;
    statValue: number;
    backgroundColor: string;
    animated: boolean;
    index: number;
}

export const AnimatedStatBar: React.FC<Props> = ({ statName, statValue, backgroundColor, animated, index }) => {
    const { colors } = useTheme();
    const { widthAnim, opacityAnim } = useStatBarAnimations();

    useEffect(() => {
        if (animated) {
            animateStatBar(widthAnim, opacityAnim, statValue, index);
        } else {
            resetStatBarAnimation(widthAnim, opacityAnim);
        }
    }, [animated, statValue, index, widthAnim, opacityAnim]);

    return (
        <Animated.View style={[styles.statRow, { opacity: opacityAnim }]}>
            <Text style={[styles.statName, { color: backgroundColor }]}>{statName}</Text>
            <View style={[styles.divider, { backgroundColor: colors.grayLight }]} />
            <Text style={[styles.statValue, { color: colors.text }]}>{statValue.toString().padStart(3, "0")}</Text>
            <View style={[styles.statBarContainer, { backgroundColor: colors.grayLight }]}>
                <Animated.View
                    style={[
                        styles.statBar,
                        {
                            width: createStatBarWidthInterpolation(widthAnim),
                            backgroundColor,
                        },
                    ]}
                />
            </View>
        </Animated.View>
    );
};
