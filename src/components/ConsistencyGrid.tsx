import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Spacing, MaxContentWidth } from '@/constants/theme';

export default function ConsistencyGrid() {
  const rows = 5;
  const cols = 7;
  const cells = Array.from({ length: rows * cols });

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Consistency</Text>
      <View style={styles.grid}>
        {cells.map((_, i) => (
          <View key={i} style={[styles.cell, { backgroundColor: i % 6 === 2 ? '#f97373' : '#1e64ff' }]} />
        ))}
      </View>
      <Text style={styles.note}>You're most active on Tuesdays. Keep it up!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: Spacing.four,
    marginTop: Spacing.four,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: Spacing.three,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.three,
  } as any,
  cell: {
    width: 36,
    height: 36,
    borderRadius: 6,
    margin: 4,
  },
  note: {
    color: '#374151',
  },
});
