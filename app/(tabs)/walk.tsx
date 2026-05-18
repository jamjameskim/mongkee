import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { useAppStore } from '../../store/useAppStore';
import { formatDistance, formatDuration } from '../../lib/dogStatus';

export default function WalkTab() {
  const { dog, recentWalks } = useAppStore();

  const recent30 = recentWalks
    .filter((w) => {
      const t = new Date(w.started_at).getTime();
      return t >= Date.now() - 30 * 24 * 60 * 60 * 1000;
    })
    .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>산책</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* 날씨 카드 */}
        <View style={styles.weatherCard}>
          <Text style={styles.weatherEmoji}>☀️</Text>
          <View>
            <Text style={styles.weatherText}>오늘 산책하기 좋아요!</Text>
            <Text style={styles.weatherSub}>맑음 · 추천 20~40분</Text>
          </View>
        </View>

        {/* 산책 시작 CTA */}
        <TouchableOpacity style={styles.startBtn} onPress={() => router.push('/walk/active')}>
          <Text style={styles.startBtnEmoji}>🐾</Text>
          <Text style={styles.startBtnText}>산책 시작하기</Text>
          <Ionicons name="chevron-forward" size={20} color="#FFF" />
        </TouchableOpacity>

        {/* 최근 기록 */}
        <Text style={styles.sectionTitle}>최근 30일 산책 기록</Text>

        {recent30.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🐕</Text>
            <Text style={styles.emptyText}>아직 산책 기록이 없어요{'\n'}첫 산책을 시작해볼까요?</Text>
          </View>
        ) : (
          recent30.map((w) => {
            const date = new Date(w.started_at);
            const dateStr = `${date.getMonth() + 1}.${date.getDate()}`;
            const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
            const dayStr = dayNames[date.getDay()];
            return (
              <View key={w.id} style={styles.walkCard}>
                <View style={styles.walkCardLeft}>
                  <Text style={styles.walkCardDate}>{dateStr} ({dayStr})</Text>
                  <View style={styles.walkCardStats}>
                    <Text style={styles.walkStat}>📍 {formatDistance(w.distance_meters)}</Text>
                    <Text style={styles.walkStat}>⏱ {formatDuration(w.duration_sec)}</Text>
                    <Text style={styles.walkStat}>👣 {w.step_count.toLocaleString()}보</Text>
                  </View>
                </View>
                <View style={styles.walkCardRight}>
                  <Text style={styles.walkCoin}>+{w.coin_earned} 🦴</Text>
                  {!w.is_valid && (
                    <Text style={styles.walkInvalid}>미인정</Text>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  weatherCard: {
    backgroundColor: '#E3F2FD', borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  weatherEmoji: { fontSize: 36 },
  weatherText: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  weatherSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  startBtn: {
    backgroundColor: COLORS.primary, borderRadius: 18, padding: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  startBtnEmoji: { fontSize: 22 },
  startBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700', flex: 1 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22 },
  walkCard: {
    backgroundColor: COLORS.surface, borderRadius: 16, padding: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  walkCardLeft: { gap: 6 },
  walkCardDate: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  walkCardStats: { flexDirection: 'row', gap: 10 },
  walkStat: { fontSize: 12, color: COLORS.textSecondary },
  walkCardRight: { alignItems: 'flex-end', gap: 4 },
  walkCoin: { fontSize: 14, fontWeight: '700', color: COLORS.coinGold },
  walkInvalid: { fontSize: 11, color: COLORS.textMuted, backgroundColor: COLORS.border, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
});
