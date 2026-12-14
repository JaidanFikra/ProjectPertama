import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Animated,
  Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SplashScreen({ onFinish }: { onFinish?: () => void }) {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 550,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(textTranslateY, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    if (!onFinish) {
      return () => pulseLoop.stop();
    }

    const timer = setTimeout(() => {
      pulseLoop.stop();
      onFinish();
    }, 1500);

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
    };
  }, [
    logoOpacity,
    logoScale,
    onFinish,
    pulseAnim,
    textOpacity,
    textTranslateY,
  ]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.logoWrapper,
          {
            opacity: logoOpacity,
            transform: [
              { scale: Animated.multiply(logoScale, pulseAnim) },
            ],
          },
        ]}>
        <View style={styles.logoOuterRing}>
          <View style={styles.logoBadge}>
            <View style={styles.calendarTopBar}>
              <View style={styles.calendarRing} />
              <View style={styles.calendarRing} />
            </View>
            <Ionicons name="checkmark" size={32} color="#FFFFFF" />
            <View style={styles.notifyDot} />
          </View>
        </View>
      </Animated.View>

      <Animated.View
        style={{
          opacity: textOpacity,
          transform: [{ translateY: textTranslateY }],
        }}>
        <Text style={styles.brandText}>Remindly</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoWrapper: {
    marginBottom: 14,
  },
  logoOuterRing: {
    width: 90,
    height: 90,
    borderRadius: 28,
    backgroundColor: '#EBF4FF',
    borderWidth: 1.5,
    borderColor: '#C7E0FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoBadge: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  calendarTopBar: {
    position: 'absolute',
    top: 10,
    flexDirection: 'row',
    gap: 15,
  },
  calendarRing: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
  },
  notifyDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#FF9500',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  brandText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#007AFF',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
});