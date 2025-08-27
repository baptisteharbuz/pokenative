import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { PRIMARY_RED } from "../../utils/colors";
import { TYPOGRAPHY } from "../../utils/typography";
import { PokeballIcon } from "../icons/PokeballIcon";

interface Props {
    message?: string;
}

export const LoadingSpinner: React.FC<Props> = ({ message = "Chargement..." }) => {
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
        outputRange: ['0deg', '360deg'],
    });

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.spinnerContainer, { transform: [{ rotate: spin }] }]}>
                <PokeballIcon size={60} color={PRIMARY_RED} />
            </Animated.View>
            <Text style={styles.text}>{message}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        // backgroundColor: "transparent",
    },
    spinnerContainer: {
        marginBottom: 20,
    },
    text: {
        ...TYPOGRAPHY.styles.body,
        marginTop: 10,
        color: "#666",
    },
});
