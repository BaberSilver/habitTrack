import { Platform, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import {Image} from 'expo-image';

export default function HomeScreen() {
  return (
    <ThemedView style={styles.container}>

      <SafeAreaView style={styles.header}>
        <Image
          source={require('@/assets/images/icon.png')}
          style={{ width: 50, height: 50}}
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
        <ThemedText style={styles.text}>
          Welcome to HabitTrack! This is the home screen.
        </ThemedText>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.five,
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
  search: {
    width: '100%',
    maxWidth: MaxContentWidth,
    padding: Spacing.three,
    borderRadius: Spacing.two,
    backgroundColor: '#eee',
    flexDirection: 'row',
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
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    marginStart: Spacing.five,
  },
  text: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: Spacing.five,
  },
});