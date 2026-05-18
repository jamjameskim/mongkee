import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { router } from 'expo-router';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../../constants';
import { useAppStore } from '../../store/useAppStore';
import { calcCoinEarned, isWalkValid } from '../../lib/dogStatus';
import type { RoutePoint, WalkSession } from '../../types';

export default function ActiveWalkScreen() {
  const { dog, user, activeWalk, startWalk, updateWalkProgress, endWalk, recentWalks, setRecentWalks, setDog } = useAppStore();
  const [permissionGranted, setPermissionGranted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const locationRef = useRef<Location.LocationSubscription | null>(null);
  const lastPosRef = useRef<{ lat: number; lng: number } | null>(null);
  const routeRef = useRef<RoutePoint[]>([]);
  const distanceRef = useRef(0);

  useEffect(() => {
    requestPermissions();
    return () => cleanup();
  }, []);

  const requestPermissions = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('위치 권한 필요', 'GPS 산책 기록을 위해 위치 권한이 필요해요.', [
        { text: '확인', onPress: () => router.back() },
      ]);
      return;
    }
    setPermissionGranted(true);
    beginWalk();
  };

  const beginWalk = async () => {
    startWalk();
    routeRef.current = [];
    distanceRef.current = 0;

    // 타이머
    timerRef.current = setInterval(() => {
      updateWalkProgress({ durationSec: Math.floor((Date.now() - (useAppStore.getState().activeWalk.startedAt ?? Date.now())) / 1000) });
    }, 1000);

    // GPS 추적
    locationRef.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 5000, distanceInterval: 5 },
      (loc) => {
        const point: RoutePoint = {
          lat: loc.coords.latitude,
          lng: loc.coords.longitude,
          timestamp: loc.timestamp,
        };

        if (lastPosRef.current) {
          const d = getDistance(lastPosRef.current.lat, lastPosRef.current.lng, point.lat, point.lng);
          // 이상치 필터: 500m 이상 점프 제외
          if (d < 500) {
            distanceRef.current += d;
            updateWalkProgress({ distanceMeters: Math.round(distanceRef.current) });
          }
        }
        lastPosRef.current = { lat: point.lat, lng: point.lng };
        routeRef.current.push(point);
        updateWalkProgress({ routePath: [...routeRef.current] });
      }
    );
  };

  const cleanup = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (locationRef.current) locationRef.current.remove();
  };

  const handleStop = () => {
    Alert.alert('산책 종료', '정말 종료할까요?', [
      { text: '계속 산책', style: 'cancel' },
      { text: '종료하기', style: 'destructive', onPress: finishWalk },
    ]);
  };

  const finishWalk = async () => {
    cleanup();
    const state = useAppStore.getState().activeWalk;
    const duration = Math.floor((Date.now() - (state.startedAt ?? Date.now())) / 1000);
    const valid = isWalkValid(duration, state.stepCount);

    // 연속 산책 일수 계산
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const streakRaw = await AsyncStorage.getItem('streak');
    const streak = streakRaw ? JSON.parse(streakRaw) : { count: 0, lastDate: '' };
    let newStreak = 1;
    if (streak.lastDate === yesterday) newStreak = streak.count + 1;
    else if (streak.lastDate === today) newStreak = streak.count;
    await AsyncStorage.setItem('streak', JSON.stringify({ count: newStreak, lastDate: today }));

    const coins = valid ? calcCoinEarned(duration, distanceRef.current, newStreak) : 0;

    const session: WalkSession = {
      id: `walk-${Date.now()}`,
      user_id: user?.id ?? 'local-user',
      dog_id: dog?.id ?? 'local-dog',
      started_at: new Date(state.startedAt ?? Date.now()).toISOString(),
      ended_at: new Date().toISOString(),
      duration_sec: duration,
      distance_meters: Math.round(distanceRef.current),
      step_count: state.stepCount,
      is_valid: valid,
      coin_earned: coins,
      route_path: routeRef.current,
      created_at: new Date().toISOString(),
    };

    const updatedWalks = [session, ...recentWalks];
    await AsyncStorage.setItem('walks', JSON.stringify(updatedWalks));

    // 코인 업데이트
    if (user && coins > 0) {
      const updatedUser = { ...user, coin_balance: user.coin_balance + coins };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    }

    setRecentWalks(updatedWalks);
    endWalk();

    router.replace({ pathname: '/walk/result', params: { sessionId: session.id } });
  };

  const { durationSec, distanceMeters, stepCount } = activeWalk;
  const minutes = Math.floor(durationSec / 60);
  const seconds = durationSec % 60;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.stopBtn} onPress={handleStop}>
          <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          <Text style={styles.stopBtnText}>중단</Text>
        </TouchableOpacity>
      </View>

      {/* 지도 영역 (임시) */}
      <View style={styles.mapPlaceholder}>
        <Ionicons name="map-outline" size={48} color={COLORS.textMuted} />
        <Text style={styles.mapPlaceholderText}>GPS 추적 중...</Text>
      </View>

      {/* 산책 정보 */}
      <View style={styles.infoPanel}>
        <View style={styles.timerRow}>
          <Text style={styles.timer}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{(distanceMeters / 1000).toFixed(2)}</Text>
            <Text style={styles.statUnit}>km</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stepCount.toLocaleString()}</Text>
            <Text style={styles.statUnit}>걸음</Text>
          </View>
        </View>

        {/* 강아지 미니 */}
        <View style={styles.dogMini}>
          <Text style={styles.dogMiniEmoji}>🐕</Text>
          <Text style={styles.dogMiniText}>{dog?.name ?? '강아지'}가 신나서 달리고 있어요!</Text>
        </View>

        <TouchableOpacity style={styles.endBtn} onPress={handleStop}>
          <Text style={styles.endBtnText}>산책 종료</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Haversine 거리 계산 (미터)
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 8 },
  stopBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', padding: 8 },
  stopBtnText: { fontSize: 15, color: COLORS.textPrimary, fontWeight: '600' },
  mapPlaceholder: {
    flex: 1, backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  mapPlaceholderText: { fontSize: 15, color: COLORS.textSecondary },
  infoPanel: {
    backgroundColor: COLORS.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 28, gap: 20, paddingBottom: 40,
    shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.08, shadowRadius: 12,
  },
  timerRow: { alignItems: 'center' },
  timer: { fontSize: 52, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: 2 },
  statsRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 40 },
  statItem: { alignItems: 'center', gap: 2 },
  statValue: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary },
  statUnit: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  statDivider: { width: 1, height: 40, backgroundColor: COLORS.border },
  dogMini: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FFF0EA', borderRadius: 12, padding: 12,
  },
  dogMiniEmoji: { fontSize: 28 },
  dogMiniText: { fontSize: 14, color: COLORS.textSecondary, flex: 1 },
  endBtn: {
    backgroundColor: COLORS.primary, borderRadius: 16, padding: 18, alignItems: 'center',
  },
  endBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
});
