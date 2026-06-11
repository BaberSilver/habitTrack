import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import useHabits from '@/hooks/useHabits';

export default function RoutinesScreen() {
  const { habits, fallbacks } = useHabits();
  const [search, setSearch] = useState('');

  const filtered = habits.filter((h) =>
    h.title.toLowerCase().includes(search.toLowerCase())
  );

  const morning = filtered.filter((h) =>
    h.subtitle?.toLowerCase().includes('morning') || h.subtitle?.toLowerCase().includes('am')
  );
  const evening = filtered.filter((h) =>
    h.subtitle?.toLowerCase().includes('evening') || h.subtitle?.toLowerCase().includes('pm')
  );
  const other = filtered.filter(
    (h) => !morning.includes(h) && !evening.includes(h)
  );

  const sections = [
    { label: 'Morning', items: morning },
    { label: 'Evening', items: evening },
    ...(other.length > 0 ? [{ label: 'Other', items: other }] : []),
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <SafeAreaView>
        {/* Header */}
        <View style={styles.topBar}>
          <ThemedText style={styles.heading}>My Routines</ThemedText>
        </View>

        {/* Search */}
        <View style={styles.searchBar}>
          <ThemedText style={styles.searchIcon}>🔍</ThemedText>
          <TextInput
            style={styles.searchInput}
            placeholder="Search habits..."
            placeholderTextColor="#9ca3af"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Sections */}
        {habits.length === 0 ? (
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyTitle}>No routines yet</ThemedText>
            <ThemedText style={styles.emptyText}>Create habits from the Dashboard to see them here.</ThemedText>
          </View>
        ) : (
          sections.map(({ label, items }) =>
            items.length === 0 ? null : (
              <View key={label} style={styles.section}>
                <View style={styles.sectionHeader}>
                  <ThemedText style={styles.sectionLabel}>{label.toUpperCase()}</ThemedText>
                  <ThemedText style={styles.sectionMeta}>
                    {items.some((h) => {
                      const completedAt = (h as any).completedAt as number | undefined | null;
                      const deadlineMinutes = (h as any).deadlineMinutes ?? 18 * 60;
                      const now = Date.now();
                      const today = new Date();
                      const deadlineDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), Math.floor(deadlineMinutes / 60), deadlineMinutes % 60, 0, 0);
                      return !completedAt && now > deadlineDate.getTime();
                    })
                      ? 'FAIL-SAFE ACTIVE'
                      : `${items.length} TOTAL`}
                  </ThemedText>
                </View>

                {items.map((habit) => {
                  const habitFallbacks = fallbacks.filter((f) => f.habitId === habit.id);
                  const completedAt = (habit as any).completedAt as number | undefined | null;
                  const deadlineMinutes = (habit as any).deadlineMinutes ?? 18 * 60;
                  const now = Date.now();
                  const today = new Date();
                  const deadlineDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), Math.floor(deadlineMinutes / 60), deadlineMinutes % 60, 0, 0);
                  const isDone = Boolean(completedAt);
                  const isMissed = !isDone && now > deadlineDate.getTime();
                  return (
                    <View key={habit.id} style={styles.routineCard}>
                      <View style={styles.habitRow}>
                        <View style={[styles.habitIcon, isDone && styles.habitIconDone, isMissed && styles.habitIconMissed]} />
                        <View style={styles.habitInfo}>
                          <ThemedText style={[styles.habitTitle, isDone && styles.habitTitleDone]}>
                            {habit.title}
                          </ThemedText>
                          {habit.subtitle ? (
                            <ThemedText style={styles.habitSub}>{habit.subtitle}</ThemedText>
                          ) : null}
                        </View>
                        <View style={[styles.checkBox, isDone && styles.checkBoxDone]}>
                          {isDone && <ThemedText style={styles.checkMark}>✓</ThemedText>}
                        </View>
                      </View>

                      {/* Progress bar */}
                      <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, { width: isDone ? '100%' : isMissed ? '0%' : '60%' }]} />
                      </View>

                      {/* Chips */}
                      {habit.subtitle?.toLowerCase().includes('high priority') && (
                        <View style={styles.chipRow}>
                          <View style={styles.chipBlue}><ThemedText style={styles.chipBlueText}>High Priority</ThemedText></View>
                          <View style={styles.chipAmber}><ThemedText style={styles.chipAmberText}>45m</ThemedText></View>
                        </View>
                      )}

                      {/* Fail-safe cards */}
                      {isMissed && habitFallbacks.map((fb) => (
                        <View key={fb.id} style={styles.failsafeCard}>
                          <View style={styles.failsafeIcon} />
                          <View style={styles.failsafeInfo}>
                            <ThemedText style={styles.failsafeTitle}>{fb.title}</ThemedText>
                            <ThemedText style={styles.failsafeSub}>Fail-Safe Trigger: If gym missed</ThemedText>
                          </View>
                        </View>
                      ))}
                    </View>
                  );
                })}
              </View>
            )
          )
        )}

        {/* Smart insight removed per user request */}

        <View style={{ height: BottomTabInset + Spacing.five }} />
      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4ff', paddingHorizontal: Spacing.four },

  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: Spacing.five, paddingBottom: Spacing.three },
  heading: { fontSize: 22, fontWeight: '700', color: '#1a3bcc' },

  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: Spacing.three, paddingVertical: 12, marginBottom: Spacing.four, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.08)' },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: '#111827' },

  emptyState: { backgroundColor: '#fff', borderRadius: 14, padding: Spacing.four, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  emptyText: { fontSize: 14, color: '#6b7280', marginTop: 4, textAlign: 'center' },

  section: { marginBottom: Spacing.four },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.two },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: '#6b7280', letterSpacing: 1 },
  sectionMeta: { fontSize: 11, fontWeight: '700', color: '#1a3bcc', letterSpacing: 0.5 },

  routineCard: { backgroundColor: '#fff', borderRadius: 16, padding: Spacing.three, marginBottom: Spacing.two, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  habitRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  habitIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#dbeafe' },
  habitIconDone: { backgroundColor: '#dcfce7' },
  habitIconMissed: { backgroundColor: '#fee2e2' },
  habitInfo: { flex: 1 },
  habitTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  habitTitleDone: { textDecorationLine: 'line-through', color: '#9ca3af' },
  habitSub: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  checkBox: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: '#d1d5db', alignItems: 'center', justifyContent: 'center' },
  checkBoxDone: { backgroundColor: '#22c55e', borderColor: '#22c55e' },
  checkMark: { color: '#fff', fontSize: 14, fontWeight: '700' },

  progressTrack: { height: 4, backgroundColor: '#e6f1fb', borderRadius: 99, marginTop: 10, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#1a3bcc', borderRadius: 99 },

  chipRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  chipBlue: { backgroundColor: '#dbeafe', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 },
  chipBlueText: { fontSize: 11, fontWeight: '700', color: '#1e40af' },
  chipAmber: { backgroundColor: '#fef3c7', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 },
  chipAmberText: { fontSize: 11, fontWeight: '700', color: '#92400e' },

  failsafeCard: { marginTop: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#fbbf24', borderRadius: 12, padding: 12, backgroundColor: '#fffcf5', flexDirection: 'row', alignItems: 'center', gap: 10 },
  failsafeIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#fef3c7' },
  failsafeInfo: { flex: 1 },
  failsafeTitle: { fontSize: 14, fontWeight: '700', color: '#92400e' },
  failsafeSub: { fontSize: 12, color: '#b45309', marginTop: 2 },

  insightCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, backgroundColor: '#eef2ff', borderRadius: 14, padding: Spacing.three, borderWidth: 0.5, borderColor: '#b5d4f4' },
  insightIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#fef3c7', alignItems: 'center', justifyContent: 'center' },
  insightContent: { flex: 1 },
  insightTitle: { fontSize: 14, fontWeight: '700', color: '#1e40af' },
  insightBody: { fontSize: 13, color: '#374151', marginTop: 3, lineHeight: 18 },
});