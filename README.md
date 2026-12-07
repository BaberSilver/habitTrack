# habitTrack

A habit-tracking mobile app built with React Native and Expo (TypeScript, Expo Router). Track daily habits with deadlines, keep routines, and see your progress and streaks.

## Features

- Dashboard with habit cards, progress ring and stat cards
- Routines screen and a time picker for daily deadlines
- Insights screen: consistency grid and recovery chart
- Fallback (backup) habits for days you cannot do the full habit
- Motivational quote card
- Local storage in SQLite, with habit data encrypted using a key kept in secure storage

## Tech

React Native, Expo (SDK 56), Expo Router, TypeScript, expo-sqlite, expo-secure-store, react-native-reanimated, react-native-svg.

## Run it

```bash
git clone https://github.com/BaberSilver/habitTrack.git
cd habitTrack
npm install
npx expo start
```

Then press `a` for an Android emulator, `i` for iOS simulator, `w` for web, or scan the QR code with Expo Go.

## Project layout

- `src/app`: screens (Dashboard, Routines, Insights)
- `src/components`: UI components
- `src/hooks/useHabits.ts` and `src/lib/habit-store.ts`: habit data layer
