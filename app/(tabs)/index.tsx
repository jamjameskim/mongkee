import { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, STATUS_CONFIG } from '../../constants';
import { calcDogStatus, getWeeklyWalkDays, formatDistance } from '../../lib/dogStatus';
import { useAppStore } from '../../store/useAppStore';
import DogCharacter from '../../components/dog/DogCharacter';

export default function HomeScreen() {
  const { dog, user, recentWalks, setDog, setUser, setRecentWalks } = useAppStore();

  useEffect(() => {
    // 로컬 스토리지에서 유저·강아지 데이터 복원
    (async () => {
      const [userRaw, dogRaw, walksRaw] = await Promise.all([
        AsyncStorage.getItem('user'),
        AsyncStorage.getItem('dog'),
        AsyncStorage.getItem('walks'),
      ]);
      if (userRaw) setUser(JSON.parse(userRaw));
      if (dogRaw) {
        const d = JSON.parse(dogRaw);
        const walks = walksRaw ? JSON.parse(walksRaw) : [];
        setRecentWalks(walks);
        const newStatus = calcDogStatus(walks);
        if (newStatus !== d.current_status) {
          d.current_status = newStatus;
          await AsyncStorage.setItem('dog', JSON.stringify(d));
        }
        setDog(d);
      }
    })();
  }, []);

  if (!dog || !user) return null;

  const status = dog.current_status;
  const statusCfg = STATUS_CONFIG[status];
  const weeklyDays = getWeeklyWalkDays(recentWalks);
  const weeklyWalkCount = weeklyDays.filter(Boolean).length;
  const totalDistance = recentWalks
    .filter((w) => {
      const t = new Date(w.started_at).getTime();
      return t >= Date.now() - 7 * 24 * 60 * 60 * 1000;
    })
    .reduce((sum, w) => sum + w.distance_meters, 0);
  const totalMin = recentWalks
    .filter((w) => {
      const t = new Date(w.started_at).getTime();
      return t >= Date.now() - 7 * 24 * 60 * 60 * 1000;
    })
    .reduce((sum, w) => sum + Math.floor(w.duration_sec / 60), 0);

  const dayLabels = ['월', '화', '수', '목', '금', '토', '일'];
  const today = new Date().getDay(); // 0=일
  const todayIdx = today === 0 ? 6 : today - 1;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.appName}>멍스타그램</Text>
        <View style={styles.headerRight}>
          <View style={styles.coinBadge}>
            <Text style={styles.coinText}>🦴 {user.coin_balance}</Text>
          </View>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="settings-outline" size={22} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 강아지 캐릭터 영역 */}
      <View style={[styles.dogSection, { backgroundColor: statusCfg.bgColor }]}>
        <DogCharacter breed={dog.breed} colorCode={dog.color_code} status={status} size={160} />
        <View style={styles.statusBadge}>
          <Text style={styles.statusEmoji}>{statusCfg.emoji}</Text>
          <Text style={styles.statusLabel}>{statusCfg.label}</Text>
        </View>
        <Text style={styles.dogName}>{dog.name}</Text>
        <Text style={styles.statusComment}>{statusCfg.comment}</Text>
      </View>

      {/* 주간 현황 카드 */}
      <View style={styles.weekCard}>
        <Text style={styles.weekTitle}>이번 주 산책 현황</Text>
        <View style={styles.weekDots}>
          {weeklyDays.map((done, i) => (
            <View key={i} style={styles.weekDayItem}>
              <View style={[
                styles.weekDot,
                done && styles.weekDotDone,
                i === todayIdx && styles.weekDotToday,
              ]} />
              <Text style={[styles.weekDayLabel, i === todayIdx && styles.weekDayLabelToday]}>
                {dayLabels[i]}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.weekStats}>
          <Text style={styles.weekStatText}>
            {weeklyWalkCount}/7일 · {formatDistance(totalDistance)} · {totalMin}분
          </Text>
        </View>
      </View>

      {/* 광고 배너 영역 (임시) */}
      <View style={styles.adBanner}>
        <Text style={styles.adText}>🛍 오늘의 추천 애견용품</Text>
        <Text style={styles.adSub}>프리미엄 간식 20% 할인 중</Text>
      </View>

      {/* 산책 CTA */}
      <TouchableOpacity style={styles.walkBtn} onPress={() => router.push('/walk/active')}>
        <Ionicons name="footsteps" size={22} color="#FFF" />
        <Text style={styles.walkBtnText}>산책 시작하기</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 40 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 60, paddingHorizontal: 20, paddingBottom: 16,
  },
  appName: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  coinBadge: {
    backgroundColor: '#FFF8E1', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: '#FFD54F',
  },
  coinText: { fontSize: 13, fontWeight: '700', color: '#F57F17' },
  iconBtn: { padding: 4 },
  dogSection: {
    marginHorizontal: 16, borderRadius: 24, padding: 24,
    alignItems: 'center', gap: 8, marginBottom: 16,
  },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statusEmoji: { fontSize: 18 },
  statusLabel: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  dogName: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary },
  statusComment: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
  weekCard: {
    marginHorizontal: 16, backgroundColor: COLORS.surface, borderRadius: 20,
    padding: 20, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border,
  },
  weekTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16 },
  weekDots: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  weekDayItem: { alignItems: 'center', gap: 6 },
  weekDot: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.border,
  },
  weekDotDone: { backgroundColor: COLORS.primary },
  weekDotToday: { borderWidth: 2, borderColor: COLORS.primaryDark },
  weekDayLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '500' },
  weekDayLabelToday: { color: COLORS.primary, fontWeight: '700' },
  weekStats: { alignItems: 'center' },
  weekStatText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  adBanner: {
    marginHorizontal: 16, backgroundColor: '#FFF0E8', borderRadius: 16,
    padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#FFD5B8',
  },
  adText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  adSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  walkBtn: {
    marginHorizontal: 16, backgroundColor: COLORS.primary, borderRadius: 18,
    padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  walkBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
});
