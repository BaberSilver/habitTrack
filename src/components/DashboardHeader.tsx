import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { ThemedText } from '@/components/themed-text';
import { Spacing, MaxContentWidth } from '@/constants/theme';

export default function DashboardHeader() {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <ThemedText style={styles.title}>Today's Habits</ThemedText>
        <ThemedText style={styles.date}>{new Date().toLocaleDateString()}</ThemedText>
      </View>

      <Image source={require('@/assets/images/icon.png')} style={styles.avatar} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
  },
  left: {
    flexDirection: 'column',
  },
  title: {
    fontSize: 28,
    color: '#000000',
    fontWeight: '700',
  },
  date: {
    fontSize: 14,
    color: '#000000',
    marginTop: 4,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
});
