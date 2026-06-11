import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

function formatMinutes(mins: number) {
  const m = ((mins % (24 * 60)) + 24 * 60) % (24 * 60);
  const hour = Math.floor(m / 60) || 0;
  const minute = m % 60;
  const am = hour < 12;
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute.toString().padStart(2, '0')} ${am ? 'AM' : 'PM'}`;
}

export default function TimeSetter({ valueMinutes, onChange }: { valueMinutes: number; onChange: (m: number) => void }) {
  const inc = (delta: number) => onChange(((valueMinutes + delta) % (24 * 60) + 24 * 60) % (24 * 60));

  return (
    <View style={styles.row}>
      <ThemedText style={styles.label}>Deadline</ThemedText>
      <View style={styles.controls}>
        <TouchableOpacity onPress={() => inc(-60)} style={styles.btn}><Text>-1h</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => inc(-15)} style={styles.btn}><Text>-15</Text></TouchableOpacity>
        <View style={styles.timeBox}><ThemedText>{formatMinutes(valueMinutes)}</ThemedText></View>
        <TouchableOpacity onPress={() => inc(15)} style={styles.btn}><Text>+15</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => inc(60)} style={styles.btn}><Text>+1h</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%', marginBottom: Spacing.two },
  label: { fontSize: 12, fontWeight: '700', color: '#6b7280', marginBottom: 6 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btn: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: '#e5e7eb' },
  timeBox: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#dbeafe', borderRadius: 8 },
});
