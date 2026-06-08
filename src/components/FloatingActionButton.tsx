import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Spacing } from '@/constants/theme';

export default function FloatingActionButton({ onPress }: { onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.container} accessibilityLabel="Add habit">
      <View style={styles.inner}>+</View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    zIndex: 20,
  },
  inner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1e64ff',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
});
