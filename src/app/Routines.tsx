import { StyleSheet, TextInput, View ,ScrollView} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import {Image} from 'expo-image';
import RoutineCard from '@/components/RoutineCard';
import SmartInsightCard from '@/components/SmartInsightCard';

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container}>

      <SafeAreaView style={styles.header}>
        <Image
          source={require('@/assets/images/icon.png')}
          style={{ width: 40, height: 40}}
        />
        <ThemedText style={styles.heading}>
          My Routines
        </ThemedText>
      </SafeAreaView>      

      <SafeAreaView style={styles.search}>
        <Image
          source={require('@/assets/images/icon.png')}
          style={styles.image}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search"
        />
      </SafeAreaView>

      <SafeAreaView style={styles.safeArea}>
        <RoutineCard title="Morning Meditation" time="7:00 AM" subtitle="Morning" />
        <RoutineCard title="Go to Gym" time="6:00 PM" subtitle="Evening — High Priority" />

        <SmartInsightCard>
          You're 40% more likely to complete 'Go to Gym' if you start before 6:15 PM.
        </SmartInsightCard>
      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: Spacing.five,
    paddingHorizontal: Spacing.five,
  },
  header: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: Spacing.five,
  },
  search: {
    width: '100%',
    height: "15%",
    borderRadius: Spacing.two,
    backgroundColor: '#f0f0f0',
    flexDirection: 'row',
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    marginBottom: Spacing.five,

  },
  image: { 
    width: 30, 
    height: 30,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    width: '100%',
    backgroundColor: '#fff',
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginStart: Spacing.five,
    color: '#002fff',
  },
  text: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: Spacing.five,
  },
});