import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Spacing, MaxContentWidth } from '@/constants/theme';

type Habit = {
  id: string;
  title: string;
  subtitle?: string;
  status?: 'pending' | 'done' | 'missed' | 'scheduled';
};

export default function HabitCard({ habit, onToggle }: { habit: Habit; onToggle: () => void }) {
  const isDone = habit.status === 'done';

  return (
    <View style={styles.card}>
      <View style={styles.leftIcon} />

      <View style={styles.content}>
        <ThemedText style={styles.title}>{habit.title}</ThemedText>
        {habit.subtitle ? <ThemedText style={styles.subtitle}>{habit.subtitle}</ThemedText> : null}
      </View>

      <TouchableOpacity onPress={onToggle} accessibilityLabel={`Toggle ${habit.title}`}>
        <View style={[styles.check, isDone ? styles.checkDone : styles.checkPending]}>
          {isDone ? <ThemedText style={styles.checkMark}>✓</ThemedText> : null}
        </View>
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
    elevation: 2,
  },
  leftIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#f3f6fb',
    marginRight: Spacing.three,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 12,
    color: '#000000',
    marginTop: 4,
  },
  check: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  checkPending: {
    backgroundColor: '#fff',
  },
  checkDone: {
    backgroundColor: '#1e64ff',
    borderColor: '#1e64ff',
  },
  checkMark: {
    color: '#fff',
    fontWeight: '700',
  },
});
