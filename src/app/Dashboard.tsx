import React, { useMemo, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import CircularProgressAnimated from '@/components/CircularProgressAnimated';
import QuoteCard from '@/components/QuoteCard';
import FloatingActionButton from '@/components/FloatingActionButton';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { getRandomQuote } from '@/data/quotes';
import useHabits from '@/hooks/useHabits';
import type { HabitRecord } from '@/lib/habit-store';
import TimeSetter from '@/components/TimeSetter';

const DEFAULT_DEADLINE = 18 * 60; // 6:00 PM

const emptyHabitDraft = {
  title: '',
  subtitle: '',
  deadlineMinutes: DEFAULT_DEADLINE,
};

const emptyFallbackDraft = { title: '', subtitle: '' };

function formatDeadline(minutes: number) {
  const normalized = ((minutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hour24 = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minute.toString().padStart(2, '0')} ${suffix}`;
}

export default function DashboardScreen() {
  const {
    habits,
    fallbacks,
    stats,
    loading,
    error,
    createHabit,
    updateHabit,
    deleteHabit,
    createFallback,
    updateFallback,
    deleteFallback,
    toggleComplete,
  } = useHabits();

  const [quote] = useState(() => getRandomQuote());
  const [showCreate, setShowCreate] = useState(false);
  const [failSafeEnabled, setFailSafeEnabled] = useState(false);
  const [activeHabitId, setActiveHabitId] = useState<string | null>(null);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [habitDraft, setHabitDraft] = useState(emptyHabitDraft);
  const [editingFallbackId, setEditingFallbackId] = useState<string | null>(null);
  const [fallbackDraft, setFallbackDraft] = useState(emptyFallbackDraft);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const activeHabit = useMemo(
    () => habits.find((h) => h.id === activeHabitId) ?? null,
    [activeHabitId, habits]
  );

  const activeFallbacks = useMemo(
    () => (activeHabit ? fallbacks.filter((f) => f.habitId === activeHabit.id) : []),
    [activeHabit, fallbacks]
  );

  const beginCreate = () => {
    setShowCreate(true);
    setEditingHabitId(null);
    setHabitDraft(emptyHabitDraft);
    setFailSafeEnabled(false);
    setFallbackDraft(emptyFallbackDraft);
    setActiveHabitId(null);
  };

  const cancelCreate = () => {
    setShowCreate(false);
    setEditingHabitId(null);
  };

  const beginEditHabit = (habit: HabitRecord) => {
    setShowCreate(true);
    setActiveHabitId(habit.id);
    setEditingHabitId(habit.id);
    setHabitDraft({
      title: habit.title,
      subtitle: habit.subtitle ?? '',
      deadlineMinutes: (habit as any).deadlineMinutes ?? DEFAULT_DEADLINE,
    });
    setEditingFallbackId(null);
    setFallbackDraft(emptyFallbackDraft);
  };

  const saveHabit = async () => {
    if (!habitDraft.title.trim()) return;
    const payload = {
      title: habitDraft.title.trim(),
      subtitle: habitDraft.subtitle.trim() || undefined,
      deadlineMinutes: habitDraft.deadlineMinutes,
    };
    if (editingHabitId) {
      await updateHabit(editingHabitId, payload);
      setActiveHabitId(editingHabitId);
    } else {
      const fallbacks = failSafeEnabled && fallbackDraft.title.trim()
        ? [{ title: fallbackDraft.title.trim(), subtitle: fallbackDraft.subtitle.trim() || undefined }]
        : [];
      const created = await createHabit(payload, fallbacks);
      setActiveHabitId(created.id);
    }
    setShowCreate(false);
    setEditingHabitId(null);
    setHabitDraft(emptyHabitDraft);
    setFailSafeEnabled(false);
    setFallbackDraft(emptyFallbackDraft);
  };

  const removeHabit = (habitId: string, habitTitle: string) => {
    Alert.alert('Delete habit?', `This removes "${habitTitle}" and all its fallbacks.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deleteHabit(habitId);
          if (activeHabitId === habitId) setActiveHabitId(null);
        },
      },
    ]);
  };

  const saveFallback = async () => {
    if (!activeHabit || !fallbackDraft.title.trim()) return;
    const payload = {
      title: fallbackDraft.title.trim(),
      subtitle: fallbackDraft.subtitle.trim() || undefined,
    };
    if (editingFallbackId) {
      await updateFallback(editingFallbackId, payload);
    } else {
      await createFallback(activeHabit.id, payload);
    }
    setEditingFallbackId(null);
    setFallbackDraft(emptyFallbackDraft);
  };

  const removeFallback = (fallbackId: string, fallbackTitle: string) => {
    Alert.alert('Delete fallback?', `Remove "${fallbackTitle}" from this habit?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deleteFallback(fallbackId);
          if (editingFallbackId === fallbackId) {
            setEditingFallbackId(null);
            setFallbackDraft(emptyFallbackDraft);
          }
        },
      },
    ]);
  };

  const renderHabitItem = ({ item: habit }: { item: HabitRecord }) => {
    const habitFallbacks = fallbacks.filter((f) => f.habitId === habit.id);
    const completedAt = (habit as any).completedAt as number | undefined | null;
    const deadlineMinutes = (habit as any).deadlineMinutes ?? DEFAULT_DEADLINE;
    const now = Date.now();
    const today = new Date();
    const deadlineDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), Math.floor(deadlineMinutes / 60), deadlineMinutes % 60, 0, 0);
    const isDone = Boolean(completedAt);
    const isMissed = !isDone && now > deadlineDate.getTime();
    return (
      <View style={styles.habitBlock}>
        {/* Primary habit card */}
        <View style={[styles.habitCard, isMissed && styles.habitCardMissed]}>
          <View style={styles.habitRow}>
            <View style={[styles.habitIconWrap, isDone && styles.habitIconDone, isMissed && styles.habitIconMissed]}>
              {/* Icon placeholder - replace with actual icon component */}
            </View>
            <View style={styles.habitInfo}>
              <ThemedText style={[styles.habitTitle, isDone && styles.habitTitleDone, isMissed && styles.habitTitleMissed]}>
                {habit.title}
              </ThemedText>
              {habit.subtitle ? (
                <ThemedText style={styles.habitSubtitle}>{habit.subtitle}</ThemedText>
              ) : null}
            </View>
            <TouchableOpacity
              style={[styles.checkCircle, isDone && styles.checkCircleDone, isMissed && styles.checkCircleMissed]}
              onPress={() => toggleComplete(habit.id)}
              accessibilityLabel={isDone ? 'Mark incomplete' : 'Mark complete'}
            >
              {isDone && <ThemedText style={styles.checkMark}>✓</ThemedText>}
              {isMissed && <ThemedText style={styles.checkMarkMissed}>✕</ThemedText>}
            </TouchableOpacity>
          </View>
          {isMissed && (
            <View style={styles.badgeRow}>
              <View style={styles.badgeMissed}>
                <ThemedText style={styles.badgeMissedText}>Missed</ThemedText>
              </View>
            </View>
          )}
          <View style={styles.habitActions}>
            <TouchableOpacity onPress={() => beginEditHabit(habit)}>
              <ThemedText style={styles.actionLink}>Edit</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => removeHabit(habit.id, habit.title)}>
              <ThemedText style={[styles.actionLink, styles.dangerLink]}>Delete</ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        {/* Fail-safe card — slides in when habit is missed */}
        {isMissed && habitFallbacks.map((fallback) => (
          <View key={fallback.id} style={styles.failsafeCard}>
            <View style={styles.failsafeIconWrap} />
            <View style={styles.failsafeInfo}>
              <ThemedText style={styles.failsafeTitle}>{fallback.title}</ThemedText>
              <ThemedText style={styles.failsafeSub}>Fail-Safe Trigger: If gym missed</ThemedText>
            </View>
          </View>
        ))}

        {/* Fallback management for selected habit */}
        {activeHabitId === habit.id && (
          <View style={styles.fallbackPanel}>
            <View style={styles.sectionHeader}>
              <ThemedText style={styles.sectionTitle}>Safety Nets</ThemedText>
            </View>
            {activeFallbacks.map((fb) => (
              <View key={fb.id} style={styles.fallbackItem}>
                <View style={styles.fallbackContent}>
                  <ThemedText style={styles.fallbackTitle}>{fb.title}</ThemedText>
                  {fb.subtitle ? <ThemedText style={styles.fallbackSubtitle}>{fb.subtitle}</ThemedText> : null}
                </View>
                <View style={styles.fallbackActions}>
                  <TouchableOpacity onPress={() => { setEditingFallbackId(fb.id); setFallbackDraft({ title: fb.title, subtitle: fb.subtitle ?? '' }); }}>
                    <ThemedText style={styles.actionLink}>Edit</ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => removeFallback(fb.id, fb.title)}>
                    <ThemedText style={[styles.actionLink, styles.dangerLink]}>Delete</ThemedText>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
            <TextInput style={styles.input} placeholder="Fallback title" value={fallbackDraft.title} onChangeText={(v) => setFallbackDraft((c) => ({ ...c, title: v }))} />
            <TextInput style={styles.input} placeholder="Fallback subtitle" value={fallbackDraft.subtitle} onChangeText={(v) => setFallbackDraft((c) => ({ ...c, subtitle: v }))} />
            <View style={styles.formActions}>
              {editingFallbackId ? (
                <TouchableOpacity onPress={() => { setEditingFallbackId(null); setFallbackDraft(emptyFallbackDraft); }} style={styles.secondaryButton}>
                  <ThemedText style={styles.secondaryButtonText}>Cancel</ThemedText>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity onPress={saveFallback} style={styles.primaryButton}>
                <ThemedText style={styles.primaryButtonText}>{editingFallbackId ? 'Save Fallback' : 'Add Fallback'}</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        data={habits}
        keyExtractor={(item) => item.id}
        renderItem={renderHabitItem}
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={styles.topBar}>
              <View>
                <ThemedText style={styles.heading}>Today's Habits</ThemedText>
                <ThemedText style={styles.dateText}>{today}</ThemedText>
              </View>
              <View style={styles.avatar}>
                <ThemedText style={styles.avatarText}>AX</ThemedText>
              </View>
            </View>

            {/* Completion card */}
            <View style={styles.completionCard}>
              <View>
                <ThemedText style={styles.completionLabel}>Daily Completion</ThemedText>
                <ThemedText style={styles.completionSub}>
                  {stats.totalCount > 0
                    ? `You're doing great!`
                    : 'Create a habit to start tracking.'}
                </ThemedText>
                <ThemedText style={styles.completionPct}>
                  {Math.round(stats.progress * 100)}%{' '}
                  <ThemedText style={styles.completionPctLabel}>GOAL PROGRESS</ThemedText>
                </ThemedText>
              </View>
              <CircularProgressAnimated size={92} strokeWidth={10} progress={stats.progress} />
            </View>


            {/* Section header */}
            <View style={styles.sectionHeader}>
              <ThemedText style={styles.sectionTitle}>Habits</ThemedText>
              <ThemedText style={styles.viewAll}>View All ›</ThemedText>
            </View>

            {loading && <ThemedText style={styles.statusText}>Loading...</ThemedText>}
            {error && <ThemedText style={[styles.statusText, { color: '#b42318' }]}>{error}</ThemedText>}
            {!loading && habits.length === 0 && (
              <View style={styles.emptyState}>
                <ThemedText style={styles.emptyTitle}>No habits yet</ThemedText>
                <ThemedText style={styles.emptyText}>Tap + to create your first smart habit.</ThemedText>
              </View>
            )}

            {/* Create / Edit form */}
            {showCreate && (
              <View style={styles.createCard}>
                <View style={styles.createCardTop}>
                  <TouchableOpacity onPress={cancelCreate}>
                    <ThemedText style={styles.cancelText}>Cancel</ThemedText>
                  </TouchableOpacity>
                  <ThemedText style={styles.createCardTitle}>{editingHabitId ? 'Edit Habit' : 'Create Smart Habit'}</ThemedText>
                  <TouchableOpacity onPress={saveHabit} style={styles.saveBtn}>
                    <ThemedText style={styles.saveBtnText}>Save</ThemedText>
                  </TouchableOpacity>
                </View>

                <ThemedText style={styles.fieldLabel}>Primary Habit Name</ThemedText>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Go to Gym"
                  value={habitDraft.title}
                  onChangeText={(v) => setHabitDraft((c) => ({ ...c, title: v }))}
                />

                <ThemedText style={styles.fieldLabel}>Deadline</ThemedText>
                <TimeSetter
                  valueMinutes={habitDraft.deadlineMinutes}
                  onChange={(m) => setHabitDraft((c) => ({ ...c, deadlineMinutes: m }))}
                />


                {/* Fail-safe toggle */}
                <View style={styles.toggleCard}>
                  <View>
                    <ThemedText style={styles.toggleBadge}>SMART FEATURE</ThemedText>
                    <ThemedText style={styles.toggleTitle}>Add Fail-Safe Logic</ThemedText>
                  </View>
                  <Switch
                    value={failSafeEnabled}
                    onValueChange={setFailSafeEnabled}
                    trackColor={{ false: '#d1d5db', true: '#1e64ff' }}
                    thumbColor="#fff"
                  />
                </View>

                {/* Fail-safe logic builder */}
                {failSafeEnabled && (
                  <View style={styles.logicCard}>
                    <View style={styles.logicHeader}>
                      <ThemedText style={styles.logicHeaderText}>🛡 LOGIC FLOW</ThemedText>
                    </View>
                    <ThemedText style={styles.logicIf}>IF</ThemedText>
                    <View style={styles.logicHighlight}>
                      <ThemedText style={styles.logicHighlightText}>{habitDraft.title || 'Your Habit'}</ThemedText>
                    </View>
                    <ThemedText style={styles.logicMiddle}>
                      is incomplete by{' '}
                      <View style={styles.logicTimeChip}>
                        <ThemedText style={styles.logicTimeChipText}>{formatDeadline(habitDraft.deadlineMinutes)}</ThemedText>
                      </View>
                    </ThemedText>
                    <ThemedText style={styles.logicThen}>THEN create a new task called:</ThemedText>
                    <View style={styles.fallbackPreview}>
                      <ThemedText style={styles.fallbackPreviewText}>{fallbackDraft.title || 'Backup habit name...'}</ThemedText>
                    </View>
                    <ThemedText style={styles.logicCaption}>
                      "Your smart coach will automatically swap this habit to reduce friction if your primary goal isn't met."
                    </ThemedText>

                    <TextInput
                      style={[styles.input, { marginTop: Spacing.three }]}
                      placeholder="Backup habit name (e.g. 30 Min Home Workout)"
                      value={fallbackDraft.title}
                      onChangeText={(v) => setFallbackDraft((c) => ({ ...c, title: v }))}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Backup subtitle (optional)"
                      value={fallbackDraft.subtitle}
                      onChangeText={(v) => setFallbackDraft((c) => ({ ...c, subtitle: v }))}
                    />
                  </View>
                )}
              </View>
            )}
          </>
        }
        ListFooterComponent={
          <>
            <QuoteCard quote={quote} />
            <View style={{ height: BottomTabInset }} />
          </>
        }
      />

      {/* <FloatingActionButton
       onPress={beginCreate}
        /> */}

        <TouchableOpacity
         style={styles.AddButton}
         onPress={beginCreate}>
                <ThemedText >
                        +
                </ThemedText>
        </TouchableOpacity>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f0f4ff' },
  container: { flex: 1 },
  content: { paddingHorizontal: Spacing.four, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },

  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: Spacing.four, marginBottom: Spacing.four },
  heading: { fontSize: 22, fontWeight: '700', color: '#1a3bcc' },
  dateText: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 13, fontWeight: '700', color: '#1e40af' },

  completionCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: Spacing.four, marginBottom: Spacing.three,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  completionLabel: { fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 2 },
  completionSub: { fontSize: 13, color: '#6b7280' },
  completionPct: { fontSize: 26, fontWeight: '700', color: '#1a3bcc', marginTop: 4 },
  completionPctLabel: { fontSize: 12, fontWeight: '600', color: '#6b7280' },

  insightBanner: { backgroundColor: '#1a3bcc', borderRadius: 14, padding: Spacing.four, marginBottom: Spacing.three },
  insightBannerBadge: { fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.75)', letterSpacing: 1, marginBottom: 4 },
  insightBannerTitle: { fontSize: 16, fontWeight: '600', color: '#fff' },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.two },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  viewAll: { fontSize: 13, color: '#1a3bcc', fontWeight: '500' },

  statusText: { color: '#6b7280', marginBottom: Spacing.two },
  emptyState: { backgroundColor: '#fff', borderRadius: 14, padding: Spacing.four, marginBottom: Spacing.three },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  emptyText: { fontSize: 14, color: '#6b7280', marginTop: 4 },

  habitBlock: { marginBottom: Spacing.two },
  habitCard: { backgroundColor: '#fff', borderRadius: 16, padding: Spacing.three, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  habitCardMissed: { backgroundColor: '#fff5f5', borderWidth: 1, borderColor: '#fecaca' },
  habitRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  habitIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#dbeafe' },
  habitIconDone: { backgroundColor: '#dcfce7' },
  habitIconMissed: { backgroundColor: '#fee2e2' },
  habitInfo: { flex: 1 },
  habitTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  habitTitleDone: { textDecorationLine: 'line-through', color: '#9ca3af' },
  habitTitleMissed: { color: '#b91c1c' },
  habitSubtitle: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  checkCircle: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: '#d1d5db', alignItems: 'center', justifyContent: 'center' },
  checkCircleDone: { backgroundColor: '#22c55e', borderColor: '#22c55e' },
  checkCircleMissed: { backgroundColor: '#fee2e2', borderColor: '#f87171' },
  checkMark: { color: '#fff', fontSize: 16, fontWeight: '700' },
  checkMarkMissed: { color: '#b91c1c', fontSize: 14, fontWeight: '700' },
  badgeRow: { flexDirection: 'row', marginTop: 8 },
  badgeMissed: { backgroundColor: '#fee2e2', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 },
  badgeMissedText: { fontSize: 11, fontWeight: '700', color: '#b91c1c' },
  habitActions: { flexDirection: 'row', gap: Spacing.two, justifyContent: 'flex-end', marginTop: Spacing.two },

  failsafeCard: {
    marginTop: 6, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#fbbf24',
    borderRadius: 14, padding: Spacing.three, backgroundColor: '#fffcf5',
    flexDirection: 'row', alignItems: 'center', gap: Spacing.two,
  },
  failsafeIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#fef3c7' },
  failsafeInfo: { flex: 1 },
  failsafeTitle: { fontSize: 14, fontWeight: '700', color: '#92400e' },
  failsafeSub: { fontSize: 12, color: '#b45309', marginTop: 2 },

  fallbackPanel: { backgroundColor: '#fff', borderRadius: 14, padding: Spacing.three, marginTop: 6 },
  fallbackItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.two, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  fallbackContent: { flex: 1 },
  fallbackTitle: { fontSize: 14, fontWeight: '600', color: '#111827' },
  fallbackSubtitle: { fontSize: 12, color: '#6b7280' },
  fallbackActions: { flexDirection: 'row', gap: Spacing.two },

  createCard: { backgroundColor: '#fff', borderRadius: 16, padding: Spacing.four, marginBottom: Spacing.three, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  createCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.four },
  createCardTitle: { fontSize: 17, fontWeight: '700', color: '#1a3bcc' },
  cancelText: { fontSize: 15, color: '#6b7280' },
  saveBtn: { backgroundColor: '#1a3bcc', borderRadius: 99, paddingHorizontal: 18, paddingVertical: 8 },
  saveBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  fieldLabel: { fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginTop: Spacing.three },
  input: { width: '100%', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: Spacing.three, paddingVertical: 12, marginBottom: Spacing.two, fontSize: 16, backgroundColor: '#fff', color: '#111827' },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginBottom: Spacing.two },
  statusChip: { borderRadius: 99, borderWidth: 1, borderColor: '#e5e7eb', paddingHorizontal: 12, paddingVertical: 6 },
  statusChipSelected: { backgroundColor: '#1a3bcc', borderColor: '#1a3bcc' },
  statusChipText: { fontSize: 12, fontWeight: '600', color: '#374151', textTransform: 'capitalize' },
  statusChipTextSelected: { color: '#fff' },

  toggleCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#eef2ff', borderRadius: 12, padding: Spacing.three, marginTop: Spacing.two },
  toggleBadge: { fontSize: 10, fontWeight: '700', color: '#d85a30', letterSpacing: 1 },
  toggleTitle: { fontSize: 15, fontWeight: '600', color: '#111827', marginTop: 2 },

  logicCard: { borderWidth: 1.5, borderColor: '#fca5a5', borderRadius: 14, padding: Spacing.three, backgroundColor: '#fff8f5', marginTop: Spacing.three },
  logicHeader: { marginBottom: Spacing.two },
  logicHeaderText: { fontSize: 11, fontWeight: '700', color: '#d85a30', letterSpacing: 1 },
  logicIf: { fontSize: 14, color: '#6b7280', marginBottom: 6 },
  logicHighlight: { backgroundColor: '#dbeafe', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14, marginBottom: 8, alignItems: 'center' },
  logicHighlightText: { fontSize: 16, fontWeight: '700', color: '#1e40af' },
  logicMiddle: { fontSize: 14, color: '#6b7280', marginBottom: 8 },
  logicTimeChip: { backgroundColor: '#dbeafe', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  logicTimeChipText: { fontSize: 14, fontWeight: '600', color: '#1e40af' },
  logicThen: { fontSize: 12, fontWeight: '700', color: '#6b7280', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  fallbackPreview: { backgroundColor: '#fef3c7', borderRadius: 10, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fallbackPreviewText: { fontSize: 15, fontWeight: '700', color: '#92400e' },
  
  AddButton: {
    position: 'absolute',
    bottom: BottomTabInset,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1a3bcc',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },

  logicCaption: { 
    fontSize: 12, 
    color: '#6b7280', 
    fontStyle: 'italic', 
    marginTop: 10, 
    lineHeight: 18 
},

  formActions: { 
    flexDirection: 'row', 
    justifyContent: 'flex-end', 
    gap: Spacing.two, 
    marginTop: Spacing.two
  },
  primaryButton: { 
    backgroundColor: '#1a3bcc', 
    borderRadius: 12, 
    paddingHorizontal: 14, 
    paddingVertical: 12 
  },
  primaryButtonText: { 
    color: '#fff', 
    fontWeight: '700'
 },
  secondaryButton: { 
    borderRadius: 12, 
    paddingHorizontal: 14, 
    paddingVertical: 12, 
    backgroundColor: '#f3f4f6' 
    },
  secondaryButtonText: { 
    color: '#111827', 
    fontWeight: '700' 
    },

  actionLink: { 
    fontSize: 12, 
    fontWeight: '700', 
    color: '#1a3bcc' 
    },
  dangerLink: { 
    color: '#b42318' 
    },
});