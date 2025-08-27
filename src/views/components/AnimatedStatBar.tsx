import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { TYPOGRAPHY } from '../../utils/typography';

interface Props {
  statName: string;
  statValue: number;
  backgroundColor: string;
  animated: boolean;
  index: number;
}

export const AnimatedStatBar: React.FC<Props> = ({ 
  statName, 
  statValue, 
  backgroundColor, 
  animated,
  index 
}) => {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animated) {
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          delay: index * 100,
          useNativeDriver: true,
        }),
        Animated.timing(widthAnim, {
          toValue: Math.min((statValue / 150) * 100, 100),
          duration: 800,
          delay: index * 100,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      widthAnim.setValue(0);
      opacityAnim.setValue(0);
    }
  }, [animated, statValue, index]);

  return (
    <Animated.View style={[styles.statRow, { opacity: opacityAnim }]}>
      <Text style={[styles.statName, { color: backgroundColor }]}>{statName}</Text>
      <View style={styles.divider} />
      <Text style={styles.statValue}>
        {statValue.toString().padStart(3, '0')}
      </Text>
      <View style={styles.statBarContainer}>
        <Animated.View
          style={[
            styles.statBar,
            {
              width: widthAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
                extrapolate: 'clamp',
              }),
              backgroundColor,
            },
          ]}
        />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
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
    backgroundColor: '#e0e0e0',
    marginHorizontal: 15,
  },
  statValue: {
    ...TYPOGRAPHY.styles.caption,
    width: 50,
    fontWeight: 'normal',
    textAlign: 'left',
  },
  statBarContainer: {
    flex: 1,
    height: 10,
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    overflow: 'hidden',
  },
  statBar: {
    height: '100%',
    borderRadius: 10,
  },
});