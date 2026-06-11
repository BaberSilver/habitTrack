import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import StatCard from '@/components/StatCard';
import ConsistencyGrid from '@/components/ConsistencyGrid';
import RecoveryChart from '@/components/RecoveryChart';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import useHabits from '@/hooks/useHabits';

export default function InsightsScreen() {
  const { stats } = useHabits();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <SafeAreaView style={styles.safeArea}>

        {/* Header */}
        <View style={styles.topBar}>
          <ThemedText style={styles.heading}>Insights</ThemedText>
          <View style={styles.avatar}>
            <ThemedText style={styles.avatarText}>AX</ThemedText>
          </View>
        </View>

        {/* Stat cards */}
        <View style={styles.statRow}>
          <View style={styles.statCard}>
            <View style={styles.statCardTop}>
              <ThemedText style={styles.statLabel}>Current Streak</ThemedText>
              <ThemedText style={styles.statIcon}>🔥</ThemedText>
            </View>
            <ThemedText style={styles.statValue}>{stats.streak}</ThemedText>
            <ThemedText style={styles.statSub}>days</ThemedText>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statCardTop}>
              <ThemedText style={styles.statLabel}>Fail-Safe Rate</ThemedText>
              <ThemedText style={styles.statIcon}>🛡</ThemedText>
            </View>
            <ThemedText style={[styles.statValue, styles.statValueWarning]}>
              {Math.round(stats.progress * 100)}%
            </ThemedText>
            <ThemedText style={styles.statSub}>
              Safety nets saved {stats.fallbackCount} habits
            </ThemedText>
          </View>
        </View>

        {/* Consistency grid */}
        <View style={styles.card}>
          <ConsistencyGrid />
        </View>

        {/* Recovery chart */}
        <View style={styles.card}>
          <RecoveryChart />
        </View>

        {/* Smart insight accent */}
        <View style={styles.insightAccent}>
          <View style={styles.insightAccentIcon}>
            <ThemedText style={{ fontSize: 18 }}>💡</ThemedText>
          </View>
          <View style={styles.insightAccentContent}>
            <ThemedText style={styles.insightAccentTitle}>Smart Insight</ThemedText>
            <ThemedText style={styles.insightAccentBody}>
              {stats.totalCount > 0
                ? `You have ${stats.completedCount} completed habits and ${stats.fallbackCount} fallback plans ready to absorb bad days.`
                : 'Create a habit and a fallback plan to turn this screen into a live recovery view.'}
            </ThemedText>
          </View>
        </View>

        <View style={{ height: BottomTabInset + Spacing.four }} />
      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4ff', paddingHorizontal: Spacing.four },
  safeArea: { flex: 1, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },

  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: Spacing.five, paddingBottom: Spacing.three },
  heading: { fontSize: 22, fontWeight: '700', color: '#1a3bcc' },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 13, fontWeight: '700', color: '#1e40af' },

  statRow: { flexDirection: 'row', gap: Spacing.three, marginBottom: Spacing.three },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: Spacing.three, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  statCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  statLabel: { 
    fontSize: 12, 
    color: '#6b7280', 
    fontWeight: '500' 
  },
  statIcon: { fontSize: 16 },
  statValue: { 
    fontSize: 24, 
    fontWeight: '700', 
    color: '#1a3bcc' 
  },
  statValueWarning: { color: '#d85a30' },
  statSub: { 
    fontSize: 12, 
    color: '#6b7280', 
    marginTop: 2 },

  card: { backgroundColor: '#fff', borderRadius: 16, padding: Spacing.three, marginBottom: Spacing.three, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },

  insightAccent: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    borderWidth: 1.5, borderColor: '#fca5a5', borderRadius: 14,
    padding: Spacing.three, backgroundColor: '#fff8f5',
  },
  insightAccentIcon: { 
    width: 36, 
    height: 36, 
    borderRadius: 10, 
    backgroundColor: '#fef3c7', 
    alignItems: 'center', 
    justifyContent: 'center', 
    flexShrink: 0
  },
  insightAccentContent: { flex: 1 },
  insightAccentTitle: { fontSize: 14, fontWeight: '700', color: '#d85a30' },
  insightAccentBody: { fontSize: 13, color: '#374151', marginTop: 4, lineHeight: 19 },
});