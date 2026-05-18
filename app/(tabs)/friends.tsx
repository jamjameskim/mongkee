import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Share, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, STATUS_CONFIG } from '../../constants';
import { useAppStore } from '../../store/useAppStore';
import DogCharacter from '../../components/dog/DogCharacter';

// 목업 친구 데이터 (Supabase 연동 전)
const MOCK_FRIENDS = [
  {
    id: 'f1',
    nickname: '코코맘',
    dog: { name: '코코', breed: 'shiba' as const, color_code: 'C03' as const, current_status: 'ACTIVE' as const },
    lastWalk: '2시간 전',
    weeklyCount: 4,
  },
  {
    id: 'f2',
    nickname: '해피아빠',
    dog: { name: '해피', breed: 'golden' as const, color_code: 'C02' as const, current_status: 'NEGLECT' as const },
    lastWalk: '5일 전',
    weeklyCount: 0,
  },
  {
    id: 'f3',
    nickname: '두부주인',
    dog: { name: '두부', breed: 'maltese' as const, color_code: 'C01' as const, current_status: 'PEAK' as const },
    lastWalk: '30분 전',
    weeklyCount: 6,
  },
];

export default function FriendsTab() {
  const { user } = useAppStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [codeInput, setCodeInput] = useState('');

  const myCode = user?.friend_code ?? 'TEMP-0000';

  const handleShareCode = async () => {
    await Share.share({
      message: `🐾 멍스타그램에서 함께 산책해요!\n내 친구 코드: ${myCode}\nhttps://mongstagram.app/add?code=${myCode}`,
    });
  };

  const handleAddFriend = () => {
    if (!codeInput.trim()) return;
    Alert.alert('친구 요청 전송', `"${codeInput.trim()}"에게 친구 요청을 보냈어요!`);
    setCodeInput('');
    setShowAddModal(false);
  };

  const handleCheer = (friend: typeof MOCK_FRIENDS[0]) => {
    Alert.alert('응원 전송!', `${friend.dog.name}에게 응원을 보냈어요 🐾`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>친구</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddModal(true)}>
          <Ionicons name="person-add-outline" size={18} color={COLORS.primary} />
          <Text style={styles.addBtnText}>친구 추가</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* 내 친구 코드 */}
        <View style={styles.myCodeCard}>
          <View>
            <Text style={styles.myCodeLabel}>내 친구 코드</Text>
            <Text style={styles.myCode}>{myCode}</Text>
          </View>
          <TouchableOpacity style={styles.shareCodeBtn} onPress={handleShareCode}>
            <Ionicons name="share-social-outline" size={16} color={COLORS.primary} />
            <Text style={styles.shareCodeText}>공유</Text>
          </TouchableOpacity>
        </View>

        {/* 친구 목록 */}
        <Text style={styles.sectionTitle}>친구 {MOCK_FRIENDS.length}명</Text>

        {MOCK_FRIENDS.map((friend) => {
          const statusCfg = STATUS_CONFIG[friend.dog.current_status];
          const isNeglected = friend.dog.current_status === 'NEGLECT';

          return (
            <View key={friend.id} style={[styles.friendCard, isNeglected && styles.friendCardNeglect]}>
              <DogCharacter
                breed={friend.dog.breed}
                colorCode={friend.dog.color_code}
                status={friend.dog.current_status}
                size={64}
              />
              <View style={styles.friendInfo}>
                <View style={styles.friendNameRow}>
                  <Text style={styles.friendDogName}>{friend.dog.name}</Text>
                  <Text style={styles.friendNickname}>· {friend.nickname}</Text>
                </View>
                <View style={styles.friendStatusRow}>
                  <Text style={styles.friendStatusEmoji}>{statusCfg.emoji}</Text>
                  <Text style={[styles.friendStatus, isNeglected && styles.friendStatusNeglect]}>
                    {statusCfg.label}
                  </Text>
                </View>
                <Text style={styles.friendLastWalk}>
                  마지막 산책: {friend.lastWalk}
                  {isNeglected ? ' ⚠' : ''}
                </Text>
              </View>
              <TouchableOpacity style={styles.cheerBtn} onPress={() => handleCheer(friend)}>
                <Text style={styles.cheerEmoji}>🐾</Text>
                <Text style={styles.cheerText}>응원</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>

      {/* 친구 추가 모달 */}
      {showAddModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>친구 추가</Text>
            <Text style={styles.modalSub}>친구의 코드를 입력해주세요</Text>
            <TextInput
              style={styles.codeInput}
              value={codeInput}
              onChangeText={setCodeInput}
              placeholder="예: ABC-1234"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="characters"
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => { setShowAddModal(false); setCodeInput(''); }}>
                <Text style={styles.modalCancelText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={handleAddFriend}>
                <Text style={styles.modalConfirmText}>요청 보내기</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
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
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FFF0EA', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1, borderColor: COLORS.primaryLight,
  },
  addBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  myCodeCard: {
    backgroundColor: COLORS.surface, borderRadius: 18, padding: 18,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  myCodeLabel: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4 },
  myCode: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: 2 },
  shareCodeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FFF0EA', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
  },
  shareCodeText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  friendCard: {
    backgroundColor: COLORS.surface, borderRadius: 18, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 14,
    borderWidth: 1, borderColor: COLORS.border,
  },
  friendCardNeglect: { borderColor: '#FFCC80', backgroundColor: '#FFFDE7' },
  friendInfo: { flex: 1, gap: 4 },
  friendNameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  friendDogName: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  friendNickname: { fontSize: 13, color: COLORS.textSecondary },
  friendStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  friendStatusEmoji: { fontSize: 14 },
  friendStatus: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  friendStatusNeglect: { color: '#E65100' },
  friendLastWalk: { fontSize: 12, color: COLORS.textMuted },
  cheerBtn: { alignItems: 'center', gap: 2, padding: 8 },
  cheerEmoji: { fontSize: 22 },
  cheerText: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  modalOverlay: {
    position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center', justifyContent: 'center',
  },
  modal: {
    backgroundColor: COLORS.surface, borderRadius: 24, padding: 28,
    width: '85%', gap: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  modalSub: { fontSize: 14, color: COLORS.textSecondary },
  codeInput: {
    backgroundColor: COLORS.background, borderRadius: 14, padding: 16,
    fontSize: 18, fontWeight: '700', color: COLORS.textPrimary,
    borderWidth: 2, borderColor: COLORS.border, letterSpacing: 2,
  },
  modalBtns: { flexDirection: 'row', gap: 12 },
  modalCancelBtn: {
    flex: 1, padding: 14, borderRadius: 14, alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  modalCancelText: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
  modalConfirmBtn: {
    flex: 1, padding: 14, borderRadius: 14, alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  modalConfirmText: { fontSize: 15, fontWeight: '700', color: '#FFF' },
});
