import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import type { BreedId, ColorId, DogStatus } from '../../constants';
import { COLORS_MAP, BREEDS } from '../../constants';

interface Props {
  breed: BreedId;
  colorCode: ColorId;
  status: DogStatus;
  size?: number;
}

// 상태별 이모지 표현 (Lottie 에셋 준비 전 임시)
const STATUS_EMOJI: Record<DogStatus, string> = {
  PEAK: '🌟',
  ACTIVE: '😊',
  NORMAL: '😐',
  DOWN: '😟',
  NEGLECT: '😴',
};

const STATUS_BG: Record<DogStatus, string> = {
  PEAK: '#FFF3CD',
  ACTIVE: '#E8F5E9',
  NORMAL: '#F5F5F5',
  DOWN: '#FFF3E0',
  NEGLECT: '#EEEEEE',
};

// 상태별 애니메이션 속도 (빠를수록 활기)
const STATUS_ANIM_SPEED: Record<DogStatus, number> = {
  PEAK: 600,
  ACTIVE: 900,
  NORMAL: 1400,
  DOWN: 2000,
  NEGLECT: 3000,
};

export default function DogCharacter({ breed, colorCode, status, size = 160 }: Props) {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const colorEntry = COLORS_MAP.find((c) => c.id === colorCode);
  const breedEntry = BREEDS.find((b) => b.id === breed);
  const speed = STATUS_ANIM_SPEED[status];

  useEffect(() => {
    if (status === 'NEGLECT') {
      // 방치: 천천히 페이드 인/아웃
      Animated.loop(
        Animated.sequence([
          Animated.timing(opacityAnim, { toValue: 0.5, duration: speed, useNativeDriver: true }),
          Animated.timing(opacityAnim, { toValue: 1, duration: speed, useNativeDriver: true }),
        ])
      ).start();
    } else {
      opacityAnim.setValue(1);
      // 나머지: 바운스
      Animated.loop(
        Animated.sequence([
          Animated.timing(bounceAnim, { toValue: status === 'DOWN' ? -4 : -10, duration: speed / 2, useNativeDriver: true }),
          Animated.timing(bounceAnim, { toValue: 0, duration: speed / 2, useNativeDriver: true }),
        ])
      ).start();
    }

    return () => {
      bounceAnim.stopAnimation();
      opacityAnim.stopAnimation();
    };
  }, [status]);

  const dotSize = size * 0.12;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: STATUS_BG[status],
          transform: [{ translateY: bounceAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      {/* 강아지 몸통 */}
      <View style={[styles.body, { backgroundColor: colorEntry?.hex ?? '#D4A574', width: size * 0.5, height: size * 0.45, borderRadius: size * 0.15 }]} />

      {/* 귀 (좌) */}
      <View style={[styles.earLeft, {
        backgroundColor: colorEntry?.hex ?? '#D4A574',
        width: size * 0.18,
        height: size * 0.22,
        borderRadius: size * 0.1,
        top: size * 0.18,
        left: size * 0.18,
      }]} />

      {/* 귀 (우) */}
      <View style={[styles.earRight, {
        backgroundColor: colorEntry?.hex ?? '#D4A574',
        width: size * 0.18,
        height: size * 0.22,
        borderRadius: size * 0.1,
        top: size * 0.18,
        right: size * 0.18,
      }]} />

      {/* 눈 (좌) */}
      <View style={[styles.eye, { width: dotSize, height: dotSize, borderRadius: dotSize / 2, top: size * 0.35, left: size * 0.3 }]} />
      {/* 눈 (우) */}
      <View style={[styles.eye, { width: dotSize, height: dotSize, borderRadius: dotSize / 2, top: size * 0.35, right: size * 0.3 }]} />

      {/* 코 */}
      <View style={[styles.nose, { width: dotSize * 1.3, height: dotSize, borderRadius: dotSize / 2, top: size * 0.46, alignSelf: 'center' }]} />

      {/* 얼룩 패턴 (C06, C07) */}
      {colorEntry?.hex2 && (
        <View style={[styles.spot, {
          backgroundColor: colorEntry.hex2,
          width: size * 0.15,
          height: size * 0.12,
          borderRadius: size * 0.06,
          top: size * 0.38,
          left: size * 0.42,
        }]} />
      )}

      {/* 상태 이모지 */}
      <Text style={[styles.statusEmoji, { fontSize: size * 0.2, bottom: size * 0.06 }]}>
        {STATUS_EMOJI[status]}
      </Text>

      {/* 견종 라벨 (개발 중 디버그용) */}
      {__DEV__ && (
        <Text style={styles.devLabel}>{breedEntry?.label}</Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  body: {
    position: 'absolute',
    top: '28%',
  },
  earLeft: {
    position: 'absolute',
    transform: [{ rotate: '-15deg' }],
  },
  earRight: {
    position: 'absolute',
    transform: [{ rotate: '15deg' }],
  },
  eye: {
    position: 'absolute',
    backgroundColor: '#2C1810',
  },
  nose: {
    position: 'absolute',
    backgroundColor: '#1A0A04',
  },
  spot: {
    position: 'absolute',
  },
  statusEmoji: {
    position: 'absolute',
  },
  devLabel: {
    position: 'absolute',
    bottom: 2,
    fontSize: 9,
    color: '#999',
  },
});
