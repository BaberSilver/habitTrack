import React from 'react';
import { View, StyleSheet, ImageBackground } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Spacing, MaxContentWidth } from '@/constants/theme';

export default function QuoteCard({ quote }: { quote?: string }) {
  const displayedQuote = quote ?? 'It does not matter how slowly you go as long as you do not stop.';

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('@/assets/images/icon.png')}
        style={styles.bg}
        imageStyle={{ borderRadius: 14 }}
      >
            <View style={styles.pill}>
                <ThemedText style={styles.pillText}>
                    MOTIVATIONAL QUOTE
                </ThemedText>
            </View>
            
            <ThemedText style={styles.quote}>
                "{displayedQuote}"
            </ThemedText>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '115%',
    maxWidth: MaxContentWidth,
    marginTop: Spacing.four,
  },
  bg: {
    width: '100%',
    height: 140,
    padding: Spacing.four,
    justifyContent: 'flex-end',
  },
  pill: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#1e64ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pillText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  quote: {
    color: '#fff',
    fontSize: 16,
    fontStyle: 'italic',
    marginTop: Spacing.five,
    flex: 1,
  },
});
