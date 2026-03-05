import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type StartScreenProps = {
  onStart: () => void;
  themeMode: 'light' | 'dark';
};

const cardStyles = [
  { top: 18, left: 22, angle: '-8deg', backgroundColor: '#E5F2FF' },
  { top: 52, left: 130, angle: '9deg', backgroundColor: '#FFDFA8' },
  { top: 96, right: 30, angle: '-6deg', backgroundColor: '#FFB68E' },
  { top: 162, left: 62, angle: '7deg', backgroundColor: '#DCD4FF' },
  { top: 206, right: 80, angle: '-7deg', backgroundColor: '#B7E9FF' },
  { bottom: 196, left: 20, angle: '-9deg', backgroundColor: '#FFE08A' },
  { bottom: 146, right: 26, angle: '8deg', backgroundColor: '#E7C5FF' },
  { bottom: 90, left: 94, angle: '-5deg', backgroundColor: '#CCEBFF' },
];

export function StartScreen({ onStart, themeMode }: StartScreenProps): React.JSX.Element {
  const isDark = themeMode === 'dark';

  return (
    <Pressable style={[styles.container, isDark && styles.containerDark]} onPress={onStart}>
      <View style={[styles.bg, isDark && styles.bgDark]} />
      {cardStyles.map((card, index) => {
        const { angle, ...placementStyle } = card;
        return (
          <View
            key={index}
            style={[styles.card, placementStyle, { transform: [{ rotate: angle }] }]}>
            <View style={styles.cardStripe} />
            <View style={styles.cardInner} />
          </View>
        );
      })}

      <Text style={[styles.version, isDark && styles.metaDark]}>Ver. 1.47</Text>
      <Text style={[styles.support, isDark && styles.metaDark]}>Support ID 1000</Text>

      <View style={styles.menuButton}>
        <Text style={styles.menuText}>{'\u2261'}</Text>
      </View>

      <View style={styles.logoWrap}>
        <Text style={styles.logoMain}>GRADING</Text>
        <View style={styles.logoBar}>
          <Text style={styles.logoBarText}>GRADING CARDS APP</Text>
        </View>
        <Text style={styles.logoSub}>Pocket</Text>
      </View>

      <Text style={[styles.tap, isDark && styles.tapDark]}>Tap to Start</Text>
      <Text style={[styles.footer, isDark && styles.footerDark]}>{'\u00A9'}2026 Grading Cards Project</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EDF3FA',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  containerDark: {
    backgroundColor: '#111927',
  },
  bg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#EAF1F8',
  },
  bgDark: {
    backgroundColor: '#0B1320',
  },
  card: {
    position: 'absolute',
    width: 56,
    height: 78,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#A9BCD3',
    padding: 4,
    shadowColor: '#27496D',
    shadowOpacity: 0.16,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardStripe: {
    height: 10,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    opacity: 0.8,
    marginBottom: 4,
  },
  cardInner: {
    flex: 1,
    borderRadius: 4,
    backgroundColor: '#FFFFFFCC',
  },
  version: {
    position: 'absolute',
    top: 12,
    left: 12,
    fontSize: 10,
    color: '#6A7D95',
    fontWeight: '600',
  },
  support: {
    position: 'absolute',
    top: 24,
    left: 12,
    fontSize: 10,
    color: '#6A7D95',
  },
  metaDark: {
    color: '#A3B2C5',
  },
  menuButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#DDE8F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    color: '#6B8099',
    fontSize: 18,
    lineHeight: 18,
  },
  logoWrap: {
    alignItems: 'center',
    marginTop: -30,
  },
  logoMain: {
    fontSize: 36,
    fontWeight: '900',
    color: '#2B6FC8',
    letterSpacing: 1,
    textShadowColor: '#F3C63E',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  logoBar: {
    marginTop: -2,
    backgroundColor: '#C22D2D',
    borderRadius: 3,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#7A1A1A',
  },
  logoBarText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  logoSub: {
    marginTop: 6,
    fontSize: 31,
    color: '#2F4F87',
    fontWeight: '300',
  },
  tap: {
    position: 'absolute',
    bottom: 58,
    fontSize: 18,
    color: '#8395AA',
    fontWeight: '500',
  },
  tapDark: {
    color: '#B7C6D8',
  },
  footer: {
    position: 'absolute',
    bottom: 12,
    fontSize: 9,
    color: '#8CA0B8',
  },
  footerDark: {
    color: '#91A4BE',
  },
});
