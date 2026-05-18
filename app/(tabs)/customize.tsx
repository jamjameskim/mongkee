import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants';
import { useAppStore } from '../../store/useAppStore';
import DogCharacter from '../../components/dog/DogCharacter';

type Category = 'outfit' | 'accessory' | 'background';

// 로컬 아이템 카탈로그 (Supabase 연동 전)
const ITEMS = {
  outfit: [
    { id: 'o_default', name: '기본 목줄', unlock: 'free', coin: null },
    { id: 'o_scarf', name: '빨간 스카프', unlock: 'level', level: 3, coin: null },
    { id: 'o_raincoat', name: '노란 비옷', unlock: 'coin', coin: 100 },
    { id: 'o_sportswear', name: '파란 운동복', unlock: 'coin', coin: 120 },
    { id: 'o_tshirt', name: '줄무늬 티셔츠', unlock: 'coin', coin: 80 },
    { id: 'o_uniform', name: '교복 세트', unlock: 'coin', coin: 150 },
    { id: 'o_space', name: '우주복', unlock: 'coin', coin: 200 },
    { id: 'o_santa', name: '산타 코스튬', unlock: 'season', coin: null },
    { id: 'o_hanbok', name: '벚꽃 한복', unlock: 'season', coin: null },
    { id: 'o_coat', name: '프리미엄 코트', unlock: 'paid', price: 1900, coin: null },
  ],
  accessory: [
    { id: 'a_default', name: '기본 인식표', unlock: 'free', coin: null },
    { id: 'a_sunglass', name: '선글라스', unlock: 'coin', coin: 100 },
    { id: 'a_flower', name: '꽃 화환', unlock: 'coin', coin: 80 },
    { id: 'a_crown', name: '왕관', unlock: 'level', level: 20, coin: null },
    { id: 'a_headset', name: '헤드셋', unlock: 'coin', coin: 120 },
    { id: 'a_ribbon', name: '나비 리본', unlock: 'coin', coin: 80 },
    { id: 'a_helmet', name: '레이싱 헬멧', unlock: 'coin', coin: 150 },
    { id: 'a_hat', name: '생일 파티햇', unlock: 'season', coin: null },
  ],
  background: [
    { id: 'bg_park', name: '기본 공원', unlock: 'free', coin: null },
    { id: 'bg_city', name: '도심 거리', unlock: 'level', level: 5, coin: null },
    { id: 'bg_beach', name: '해변', unlock: 'coin', coin: 150 },
    { id: 'bg_night', name: '야경 도시', unlock: 'coin', coin: 200 },
    { id: 'bg_space', name: '우주', unlock: 'coin', coin: 250 },
    { id: 'bg_snow', name: '설원', unlock: 'season', coin: null },
    { id: 'bg_cherry', name: '벚꽃 공원', unlock: 'season', coin: null },
  ],
} as const;

export default function CustomizeTab() {
  const { dog, user } = useAppStore();
  const [category, setCategory] = useState<Category>('outfit');
  const [equippedItems, setEquippedItems] = useState<Record<Category, string>>({
    outfit: 'o_default',
    accessory: 'a_default',
    background: 'bg_park',
  });

  if (!dog || !user) return null;

  const handleItemTap = (item: typeof ITEMS[Category][number]) => {
    if (item.unlock === 'free') {
      setEquippedItems((prev) => ({ ...prev, [category]: item.id }));
      return;
    }
    if (item.unlock === 'coin' && item.coin != null) {
      if (user.coin_balance < item.coin) {
        Alert.alert('코인 부족', `코인이 부족해요.\n현재: ${user.coin_balance}🦴 / 필요: ${item.coin}🦴\n산책하고 코인을 모아봐요!`);
        return;
      }
      Alert.alert(`${item.name} 구매`, `코인 ${item.coin}개를 사용해 구매할까요?`, [
        { text: '취소', style: 'cancel' },
        {
          text: '구매',
          onPress: () => setEquippedItems((prev) => ({ ...prev, [category]: item.id })),
        },
      ]);
      return;
    }
    if (item.unlock === 'level') {
      const requiredLevel = (item as any).level as number;
      Alert.alert('레벨 잠금', `Lv.${requiredLevel} 달성 시 해금돼요!\n현재 레벨: Lv.${user.level}`);
      return;
    }
    if (item.unlock === 'season') {
      Alert.alert('시즌 한정', '시즌 이벤트 기간에만 획득할 수 있어요!');
      return;
    }
    if (item.unlock === 'paid') {
      Alert.alert('프리미엄 아이템', `₩${(item as any).price?.toLocaleString()}에 구매할 수 있어요.`);
      return;
    }
  };

  const categoryItems = ITEMS[category];
  const equippedId = equippedItems[category];

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.title}>꾸미기</Text>
        <View style={styles.coinBadge}>
          <Text style={styles.coinText}>🦴 {user.coin_balance}</Text>
        </View>
      </View>

      {/* 강아지 미리보기 */}
      <View style={styles.previewArea}>
        <DogCharacter breed={dog.breed} colorCode={dog.color_code} status={dog.current_status} size={140} />
        <Text style={styles.previewName}>{dog.name}</Text>
        <Text style={styles.previewEquipped}>
          착용 중: {categoryItems.find((i) => i.id === equippedId)?.name ?? '—'}
        </Text>
      </View>

      {/* 카테고리 탭 */}
      <View style={styles.categoryTabs}>
        {(['outfit', 'accessory', 'background'] as Category[]).map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.categoryTab, category === cat && styles.categoryTabActive]}
            onPress={() => setCategory(cat)}
          >
            <Text style={[styles.categoryTabText, category === cat && styles.categoryTabTextActive]}>
              {cat === 'outfit' ? '의상' : cat === 'accessory' ? '액세서리' : '배경'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 아이템 그리드 */}
      <ScrollView contentContainerStyle={styles.itemGrid}>
        {categoryItems.map((item) => {
          const isEquipped = item.id === equippedId;
          const isLocked = item.unlock !== 'free';

          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.itemCard, isEquipped && styles.itemCardEquipped]}
              onPress={() => handleItemTap(item)}
            >
              {/* 아이템 이미지 (임시 이모지) */}
              <Text style={styles.itemEmoji}>
                {item.unlock === 'season' ? '🎌' :
                  item.unlock === 'paid' ? '💎' :
                  item.unlock === 'level' ? '🏆' :
                  item.unlock === 'coin' ? '🦴' : '✓'}
              </Text>
              <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.itemSub}>
                {item.unlock === 'free' ? '보유' :
                  item.unlock === 'coin' ? `${(item as any).coin}🦴` :
                  item.unlock === 'level' ? `Lv.${(item as any).level}` :
                  item.unlock === 'season' ? '시즌' :
                  `₩${(item as any).price?.toLocaleString()}`}
              </Text>
              {isEquipped && (
                <View style={styles.equippedBadge}>
                  <Ionicons name="checkmark" size={12} color="#FFF" />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 60, paddingHorizontal: 20, paddingBottom: 8,
  },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary },
  coinBadge: {
    backgroundColor: '#FFF8E1', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: '#FFD54F',
  },
  coinText: { fontSize: 13, fontWeight: '700', color: '#F57F17' },
  previewArea: {
    alignItems: 'center', paddingVertical: 20,
    backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border,
    gap: 6,
  },
  previewName: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  previewEquipped: { fontSize: 13, color: COLORS.textSecondary },
  categoryTabs: {
    flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  categoryTab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  categoryTabActive: { borderBottomWidth: 2, borderBottomColor: COLORS.primary },
  categoryTabText: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted },
  categoryTabTextActive: { color: COLORS.primary },
  itemGrid: {
    flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 12, paddingBottom: 40,
  },
  itemCard: {
    width: '30%', backgroundColor: COLORS.surface, borderRadius: 14, padding: 12,
    alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, gap: 4,
    position: 'relative',
  },
  itemCardEquipped: { borderColor: COLORS.primary, backgroundColor: '#FFF0EA' },
  itemEmoji: { fontSize: 32 },
  itemName: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, textAlign: 'center' },
  itemSub: { fontSize: 11, color: COLORS.textSecondary },
  equippedBadge: {
    position: 'absolute', top: 6, right: 6,
    backgroundColor: COLORS.primary, borderRadius: 8, width: 16, height: 16,
    alignItems: 'center', justifyContent: 'center',
  },
});
