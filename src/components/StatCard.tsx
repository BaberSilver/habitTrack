import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Spacing, MaxContentWidth } from '@/constants/theme';

export default function StatCard({ title, value, subtitle }: { title: string; value: string; subtitle?: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f3f6fb',
    borderRadius: 12,
    padding: Spacing.four,
    width: '48%',
  },
  title: {
    fontSize: 12,
    color: '#374151',
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
});
