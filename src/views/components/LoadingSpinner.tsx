import React, { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { styles } from "../../styles/ComponentsStyle/LoadingSpinnerStyle";
import { PokeballIcon } from "../icons/MainIcons";

interface Props {
    message?: string;
}

export const LoadingSpinner: React.FC<Props> = ({ message = "Chargement..." }) => {
    const { colors } = useTheme();
    const spinValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const startSpinning = () => {
            Animated.loop(
                Animated.timing(spinValue, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            ).start();
        };

        startSpinning();
    }, [spinValue]);

    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "360deg"],
    });

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <Animated.View style={[styles.spinnerContainer, { transform: [{ rotate: spin }] }]}>
                <PokeballIcon size={60} color={colors.primary} />
            </Animated.View>
            <Text style={[styles.text, { color: colors.text }]}>{message}</Text>
        </View>
    );
};
