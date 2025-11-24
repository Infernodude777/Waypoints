import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

export default function DirectionalArrow({ bearing, size = 60 }) {
  const rotation = useSharedValue(bearing);
  const pulse = useSharedValue(1);

  useEffect(() => {
    rotation.value = withTiming(bearing, {
      duration: 300,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
  }, [bearing]);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1.1, { duration: 1000 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { rotate: `${rotation.value}deg` },
        { scale: pulse.value },
      ],
    };
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.arrow, animatedStyle]}>
        <Ionicons name="navigate" size={size} color="#3b82f6" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
