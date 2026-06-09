import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Spacing, MaxContentWidth } from '@/constants/theme';

export default function RoutineCard({ title, time, subtitle, onToggle }: { title: string; time?: string; subtitle?: string; onToggle?: () => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.left} />
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        {time ? <Text style={styles.time}>{time}</Text> : null}
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <TouchableOpacity onPress={onToggle}>
        <View style={styles.checkbox} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: MaxContentWidth,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: Spacing.four,
    marginVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 1,
  },
  left: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#eef4ff',
    marginRight: Spacing.three,
  },
  content: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700' },
  time: { fontSize: 12, color: '#6b7280', marginTop: 4 },
  subtitle: { fontSize: 12, color: '#9ca3af', marginTop: 6 },
  checkbox: { width: 28, height: 28, borderRadius: 6, borderWidth: 1, borderColor: '#d1d5db' },
});
