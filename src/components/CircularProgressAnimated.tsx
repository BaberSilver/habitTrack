import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

type Props = {
  size?: number;
  strokeWidth?: number;
  progress: number; 
  duration?: number;
  color?: string;
  trackColor?: string;
  showPercent?: boolean;
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function CircularProgressAnimated({
  size = 90,
  strokeWidth = 10,
  progress = 0,
  duration = 800,
  color = '#1e64ff',
  trackColor = '#eef3ff',
  showPercent = true,
}: Props) {
  const clamped = Math.max(0, Math.min(1, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const half = size / 2;

  const animated = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animated, {
      toValue: clamped,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [clamped, duration, animated]);

  const strokeDashoffset = animated.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(clamped * 100), min: 0, max: 100 }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${half}, ${half}`}>
          <Circle cx={half} cy={half} r={radius} stroke={trackColor} strokeWidth={strokeWidth} fill="transparent" />
          <AnimatedCircle
            cx={half}
            cy={half}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
          />
        </G>
      </Svg>

      {showPercent ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <View style={styles.center}>
            <Text style={[styles.percentText, { color }]}>{Math.round(clamped * 100)}%</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
