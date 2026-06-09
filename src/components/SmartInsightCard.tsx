import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Spacing } from '@/constants/theme';

export default function SmartInsightCard({ children }: { children?: React.ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Smart Insight</Text>
      <Text style={styles.body}>{children ?? 'Your smart insight will appear here.'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: Spacing.four,
    marginTop: Spacing.four,
    borderWidth: 1,
    borderColor: '#e6eefc',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e64ff',
    marginBottom: 8,
  },
  body: {
    color: '#374151',
  },
});
