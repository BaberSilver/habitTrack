import React from 'react';
import { StyleSheet, FlatList, View,ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import DashboardHeader from '@/components/DashboardHeader';
import HabitCard from '@/components/HabitCard';
import QuoteCard from '@/components/QuoteCard';
import FloatingActionButton from '@/components/FloatingActionButton';
import useHabits from '@/hooks/useHabits';
import CircularProgressAnimated from '@/components/CircularProgressAnimated';

export default function HomeScreen() {
  const { habits, toggleComplete } = useHabits();

  return (
    <ScrollView style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <DashboardHeader />

        <View style={styles.completionPlaceholder}>
          <View>
            <ThemedText style={styles.completionTitle}>Daily Completion</ThemedText>
            <ThemedText style={styles.completionSub}>You're doing great — keep it up.</ThemedText>
          </View>
          
          <CircularProgressAnimated size={92} strokeWidth={10} progress={0.65} />
        </View>


        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Habits</ThemedText>
          <ThemedText style={styles.sectionLink}>View All</ThemedText>
        </View>

        <FlatList
          data={habits}
          keyExtractor={(i) => i.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <HabitCard habit={item} onToggle={() => toggleComplete(item.id)} />
          )}
        />

        <QuoteCard />

        <FloatingActionButton />
      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.five,
    backgroundColor: '#fff',
  },
  safe: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingBottom: BottomTabInset,
  },
  header: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    marginStart: Spacing.five,
    paddingHorizontal: Spacing.five,
    paddingBottom: Spacing.five,
  },
  header1: {
    marginTop: Spacing.five,
    maxWidth: MaxContentWidth,
  },
  image: { 
    width: 20, 
    height: 20, 
    marginRight: Spacing.two 
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    marginStart: Spacing.five,
    color: '#002fff',
  },
  heading1: {
    fontSize: 32,
    fontWeight: 'bold',
    marginStart: Spacing.five,
    color: '#000000',
  },
  completionPlaceholder: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: Spacing.three,
    padding: Spacing.four,
    marginTop: Spacing.four,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  completionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },
  completionSub: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  completionRightPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#f3f6fb',
  },
  text: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: Spacing.five,
    color: '#000000',
  },
  text1: {
    fontSize: 16,
    marginTop: Spacing.two,
    marginStart: Spacing.five,
    marginBottom: Spacing.five,
    color: '#000000',
  },
  completion: {
    width: '100%',
    maxWidth: MaxContentWidth,
    padding: Spacing.five,
    borderRadius: Spacing.three,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    marginTop: Spacing.five,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  sectionHeader: {
    marginTop: Spacing.four,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  sectionLink: {
    fontSize: 14,
    color: '#1e64ff',
  },
  list: {
    paddingVertical: Spacing.two,
  },
});