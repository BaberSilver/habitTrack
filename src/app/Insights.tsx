
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import StatCard from '@/components/StatCard';
import ConsistencyGrid from '@/components/ConsistencyGrid';
import RecoveryChart from '@/components/RecoveryChart';
import SmartInsightCard from '@/components/SmartInsightCard';


export default function HomeScreen() {
  return (
    <ScrollView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.row}>
          <StatCard title="Current Streak" value="12" subtitle="days" />
          <StatCard title="Fail-Safe Rate" value="85%" subtitle="Safety nets saved 17 habits" />
        </View>

        <ConsistencyGrid />

        <RecoveryChart />

        <SmartInsightCard>
          On Wednesdays, your energy dips. Your '2-minute stretch' backup is keeping your momentum alive. Great job using the safety net!
        </SmartInsightCard>
      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: Spacing.five,
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: Spacing.five,
  },
  text: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: Spacing.five,
  },
});