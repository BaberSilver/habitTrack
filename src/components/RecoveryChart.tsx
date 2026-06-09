import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Spacing } from '@/constants/theme';

export default function RecoveryChart() {
  const bars = [3, 5, 4, 5, 6, 4];

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Recovery Analysis</Text>
      <View style={styles.chart}>
        {bars.map((b, i) => (
          <View key={i} style={styles.barColumn}>
            <View style={[styles.bar, { height: 20 * b }]} />
            <Text style={styles.barLabel}>{['Mon','Tue','Wed','Thu','Fri','Sat'][i]}</Text>
          </View>
        ))}
      </View>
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
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  barColumn: {
    alignItems: 'center',
    width: 40,
  },
  bar: {
    width: 28,
    backgroundColor: '#1e64ff',
    borderRadius: 6,
  },
  barLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
  },
});
