import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Spacing, MaxContentWidth } from '@/constants/theme';

type Habit = {
  id: string;
  title: string;
  subtitle?: string;
  deadlineMinutes?: number;
  completedAt?: number | null;
};

type HabitCardProps = {
  habit: Habit;
  onToggle: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onManageFallbacks?: () => void;
};

export default function HabitCard({ habit, onToggle, onEdit, onDelete, onManageFallbacks }: HabitCardProps) {
  const isDone = Boolean(habit.completedAt);

  return (
    <View style={styles.card}>
      <View style={styles.mainRow}>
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

      {onEdit || onDelete || onManageFallbacks ? (
        <View style={styles.actionRow}>
          {onEdit ? (
            <TouchableOpacity onPress={onEdit} style={styles.actionButton} accessibilityLabel={`Edit ${habit.title}`}>
              <ThemedText style={styles.actionText}>Edit</ThemedText>
            </TouchableOpacity>
          ) : null}

          {onManageFallbacks ? (
            <TouchableOpacity
              onPress={onManageFallbacks}
              style={styles.actionButton}
              accessibilityLabel={`Manage fallbacks for ${habit.title}`}
            >
              <ThemedText style={styles.actionText}>Fallbacks</ThemedText>
            </TouchableOpacity>
          ) : null}

          {onDelete ? (
            <TouchableOpacity onPress={onDelete} style={styles.actionButton} accessibilityLabel={`Delete ${habit.title}`}>
              <ThemedText style={[styles.actionText, styles.dangerText]}>Delete</ThemedText>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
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
    elevation: 2,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  actionButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1e64ff',
  },
  dangerText: {
    color: '#b42318',
  },
});
