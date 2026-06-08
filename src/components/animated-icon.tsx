import React, { JSX } from 'react';
import { View, StyleSheet } from 'react-native';

// Minimal placeholder for the demo AnimatedSplashOverlay
export function AnimatedSplashOverlay(): JSX.Element {
  return <View style={styles.hidden} />;
}

export default AnimatedSplashOverlay;

const styles = StyleSheet.create({
  hidden: {
    width: 0,
    height: 0,
  },
});
