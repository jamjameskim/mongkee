import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Share } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, STATUS_CONFIG } from '../../constants';
import { useAppStore } from '../../store/useAppStore';
import { calcDogStatus, formatDistance, formatDuration } from '../../lib/dogStatus';
import DogCharacter from '../../components/dog/DogCharacter';

export default function WalkResultScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const { dog, user, recentWalks } = useAppStore();
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const session = recentWalks.find((w) => w.id === sessionId);
  const newStatus = calcDogStatus(recentWalks);
  const statusCfg = STATUS_CONFIG[newStatus];

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  if (!session || !dog) return null;

  const isValid = session.is_valid;

  const handleShare = async () => {
    await Share.share({
      message: `🐾 ${dog.name}와 오늘 산책했어요!\n${formatDistance(session.distance_meters)} · ${formatDuration(session.duration_sec)} · ${session.step_count.toLocaleString()}보\n#멍스타그램 #${dog.name}산책`,
    });
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* 완료 헤더 */}
        <Text style={styles.title}>{isValid ? '🎉 산책 완료!' : '산책 기록 저장됨'}</Text>

        {/* 강아지 캐릭터 */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <DogCharacter breed={dog.breed} colorCode={dog.color_code} status={newStatus} size={160} />
        </Animated.View>

        {/* 상태 */}
        <View style={[styles.statusBubble, { backgroundColor: statusCfg.bgColor }]}>
          <Text style={styles.statusEmoji}>{statusCfg.emoji}</Text>
          <Text style={styles.statusComment}>{statusCfg.comment}</Text>
        </View>

        {/* 산책 통계 */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{formatDistance(session.distance_meters)}</Text>
            <Text style={styles.statLabel}>거리</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{formatDuration(session.duration_sec)}</Text>
            <Text style={styles.statLabel}>시간</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{session.step_count.toLocaleString()}</Text>
            <Text style={styles.statLabel}>걸음</Text>
          </View>
        </View>

        {/* 코인 보상 */}
        {isValid && (
          <View style={styles.coinReward}>
            <Text style={styles.coinText}>획득한 뼈다귀 코인: +{session.coin_earned} 🦴</Text>
          </View>
        )}

        {!isValid && (
          <Text style={styles.invalidNote}>최소 5분 또는 500보 미충족으로 횟수에는 미반영됩니다</Text>
        )}

        {/* 버튼들 */}
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
            <Ionicons name="share-social-outline" size={18} color={COLORS.primary} />
            <Text style={styles.shareBtnText}>공유하기</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.homeBtn} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.homeBtnText}>홈으로</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 20 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary },
  statusBubble: { borderRadius: 16, paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center', gap: 4 },
  statusEmoji: { fontSize: 24 },
  statusComment: { fontSize: 15, color: COLORS.textPrimary, fontWeight: '600' },
  statsGrid: {
    flexDirection: 'row', gap: 12, width: '100%',
  },
  statBox: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: 16, padding: 16,
    alignItems: 'center', gap: 4, borderWidth: 1, borderColor: COLORS.border,
  },
  statValue: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  statLabel: { fontSize: 12, color: COLORS.textSecondary },
  coinReward: {
    backgroundColor: '#FFF8E1', borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12,
    borderWidth: 1, borderColor: '#FFD54F',
  },
  coinText: { fontSize: 15, fontWeight: '700', color: '#F57F17' },
  invalidNote: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center' },
  btnRow: { flexDirection: 'row', gap: 12, width: '100%' },
  shareBtn: {
    flex: 1, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    borderWidth: 2, borderColor: COLORS.primary,
  },
  shareBtnText: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },
  homeBtn: {
    flex: 1, backgroundColor: COLORS.primary, borderRadius: 16, padding: 16, alignItems: 'center',
  },
  homeBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});
