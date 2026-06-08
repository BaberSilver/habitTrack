import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Pressable, StyleSheet, useColorScheme, View } from 'react-native';

import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <FixedBottomTabList>
          <TabTrigger name="Dashboard" href="/Dashboard" asChild>
            <TabButton>Dashboard</TabButton>
          </TabTrigger>
          <TabTrigger name="Routines" href="/Routines" asChild>
            <TabButton>Routines</TabButton>
          </TabTrigger>
          <TabTrigger name="Insights" href="/Insights" asChild>
            <TabButton>Insights</TabButton>
          </TabTrigger>
        </FixedBottomTabList>
      </TabList>
    </Tabs>
  );
}

function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable
      {...props}
      style={({ pressed }) => [styles.tabButton, pressed && styles.tabButtonPressed]}>
      <View style={isFocused ? styles.tabButtonActive : styles.tabButtonInactive}>
        {children}
      </View>
    </Pressable>
  );
}

function FixedBottomTabList(props: TabListProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <View
      {...props}
      style={styles.fixedShell}>
      <View
        style={{
          width: '100%',
          maxWidth: MaxContentWidth,
          display: 'flex',
          alignItems: 'center',
          gap: Spacing.one,
          padding: Spacing.one,
          borderRadius: 999,
          backgroundColor: colors.backgroundElement,
          borderWidth: 1,
          borderColor: scheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
          boxShadow: scheme === 'dark'
            ? '0 20px 40px rgba(0, 0, 0, 0.45)'
            : '0 20px 40px rgba(15, 23, 42, 0.12)',
        }}>
        {props.children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fixedShell: {
    position: 'fixed',
    left: Spacing.four,
    right: Spacing.four,
    bottom: Spacing.four,
    zIndex: 20,
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
  },
  tabButtonPressed: {
    opacity: 0.8,
  },
  tabButtonActive: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 999,
    backgroundColor: Colors.light.backgroundSelected,
  },
  tabButtonInactive: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 999,
  },
});
