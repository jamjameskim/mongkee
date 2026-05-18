import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BREEDS, COLORS_MAP, COLORS } from '../../constants';
import type { BreedId, ColorId } from '../../constants';
import DogCharacter from '../../components/dog/DogCharacter';
import { useAppStore } from '../../store/useAppStore';

type Step = 'breed' | 'color' | 'name' | 'owner';

export default function OnboardingScreen() {
  const { setIsOnboarded, setDog, setUser } = useAppStore();
  const [step, setStep] = useState<Step>('breed');
  const [selectedBreed, setSelectedBreed] = useState<BreedId>('maltese');
  const [selectedColor, setSelectedColor] = useState<ColorId>('C02');
  const [dogName, setDogName] = useState('');
  const [ownerName, setOwnerName] = useState('');

  const handleNext = async () => {
    if (step === 'breed') setStep('color');
    else if (step === 'color') setStep('name');
    else if (step === 'name') {
      if (!dogName.trim()) { Alert.alert('이름을 입력해주세요'); return; }
      setStep('owner');
    } else {
      if (!ownerName.trim()) { Alert.alert('닉네임을 입력해주세요'); return; }
      await finishOnboarding();
    }
  };

  const finishOnboarding = async () => {
    // 로컬에 임시 저장 (Supabase 연동 전)
    const mockUser = {
      id: 'local-user',
      nickname: ownerName.trim(),
      avatar_url: null,
      friend_code: 'TEMP-0000',
      coin_balance: 0,
      level: 1,
      experience: 0,
      created_at: new Date().toISOString(),
    };
    const mockDog = {
      id: 'local-dog',
      user_id: 'local-user',
      name: dogName.trim(),
      breed: selectedBreed,
      color_code: selectedColor,
      current_status: 'NORMAL' as const,
      status_updated_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    await Promise.all([
      AsyncStorage.setItem('onboarded', 'true'),
      AsyncStorage.setItem('user', JSON.stringify(mockUser)),
      AsyncStorage.setItem('dog', JSON.stringify(mockDog)),
    ]);

    setUser(mockUser);
    setDog(mockDog);
    setIsOnboarded(true);
    router.replace('/(tabs)');
  };

  const stepIndex = ['breed', 'color', 'name', 'owner'].indexOf(step);
  const stepLabel = ['견종 선택', '색상 선택', '이름 짓기', '보호자 정보'];

  return (
    <View style={styles.container}>
      {/* 진행 바 */}
      <View style={styles.progressContainer}>
        {stepLabel.map((label, i) => (
          <View key={i} style={[styles.progressDot, i <= stepIndex && styles.progressDotActive]} />
        ))}
      </View>

      <Text style={styles.stepLabel}>{stepLabel[stepIndex]}</Text>

      {/* 미리보기 */}
      <View style={styles.previewContainer}>
        <DogCharacter breed={selectedBreed} colorCode={selectedColor} status="NORMAL" size={150} />
        {(step === 'name' || step === 'owner') && dogName.trim() && (
          <Text style={styles.dogNamePreview}>{dogName}</Text>
        )}
      </View>

      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent}>
        {/* Step 1: 견종 */}
        {step === 'breed' && (
          <View style={styles.optionGrid}>
            {BREEDS.map((b) => (
              <TouchableOpacity
                key={b.id}
                style={[styles.breedCard, selectedBreed === b.id && styles.breedCardSelected]}
                onPress={() => setSelectedBreed(b.id)}
              >
                <Text style={styles.breedEmoji}>{b.emoji}</Text>
                <Text style={[styles.breedLabel, selectedBreed === b.id && styles.breedLabelSelected]}>
                  {b.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Step 2: 색상 */}
        {step === 'color' && (
          <View style={styles.colorRow}>
            {COLORS_MAP.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={[styles.colorChip, selectedColor === c.id && styles.colorChipSelected]}
                onPress={() => setSelectedColor(c.id)}
              >
                <View style={[styles.colorCircle, { backgroundColor: c.hex }]}>
                  {c.hex2 && (
                    <View style={[styles.colorCircleHalf, { backgroundColor: c.hex2 }]} />
                  )}
                </View>
                <Text style={styles.colorLabel}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Step 3: 이름 */}
        {step === 'name' && (
          <View style={styles.inputSection}>
            <Text style={styles.inputHint}>강아지 이름을 지어주세요 (최대 8자)</Text>
            <TextInput
              style={styles.textInput}
              value={dogName}
              onChangeText={(t) => setDogName(t.slice(0, 8))}
              placeholder="예: 뽀삐, 코코, 해피"
              placeholderTextColor={COLORS.textMuted}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleNext}
            />
            <TouchableOpacity style={styles.suggestBtn} onPress={() => {
              const names = ['뽀삐', '코코', '해피', '초코', '몽이', '바둑이', '두부', '콩이'];
              setDogName(names[Math.floor(Math.random() * names.length)]);
            }}>
              <Text style={styles.suggestBtnText}>🎲 이름 추천받기</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Step 4: 보호자 */}
        {step === 'owner' && (
          <View style={styles.inputSection}>
            <Text style={styles.inputHint}>보호자 닉네임을 입력해주세요 (최대 10자)</Text>
            <TextInput
              style={styles.textInput}
              value={ownerName}
              onChangeText={(t) => setOwnerName(t.slice(0, 10))}
              placeholder="예: 제임스, 코코맘"
              placeholderTextColor={COLORS.textMuted}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleNext}
            />
          </View>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
        <Text style={styles.nextBtnText}>
          {step === 'owner' ? '시작하기 🐾' : '다음'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 60, paddingHorizontal: 24 },
  progressContainer: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  progressDot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: COLORS.border },
  progressDotActive: { backgroundColor: COLORS.primary },
  stepLabel: { fontSize: 22, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 24 },
  previewContainer: { alignItems: 'center', marginBottom: 24 },
  dogNamePreview: { marginTop: 12, fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
  scrollArea: { flex: 1 },
  scrollContent: { paddingBottom: 24 },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  breedCard: {
    width: '47%', padding: 20, borderRadius: 16, backgroundColor: COLORS.surface,
    alignItems: 'center', borderWidth: 2, borderColor: COLORS.border,
  },
  breedCardSelected: { borderColor: COLORS.primary, backgroundColor: '#FFF0EA' },
  breedEmoji: { fontSize: 40, marginBottom: 8 },
  breedLabel: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
  breedLabelSelected: { color: COLORS.primary },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  colorChip: {
    width: '30%', alignItems: 'center', padding: 12, borderRadius: 12,
    backgroundColor: COLORS.surface, borderWidth: 2, borderColor: COLORS.border,
  },
  colorChipSelected: { borderColor: COLORS.primary },
  colorCircle: { width: 40, height: 40, borderRadius: 20, marginBottom: 6, overflow: 'hidden' },
  colorCircleHalf: { position: 'absolute', right: 0, top: 0, width: '50%', height: '100%' },
  colorLabel: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center' },
  inputSection: { gap: 16 },
  inputHint: { fontSize: 15, color: COLORS.textSecondary },
  textInput: {
    backgroundColor: COLORS.surface, borderRadius: 14, padding: 16,
    fontSize: 18, fontWeight: '600', color: COLORS.textPrimary,
    borderWidth: 2, borderColor: COLORS.border,
  },
  suggestBtn: { alignSelf: 'flex-start', padding: 10 },
  suggestBtnText: { fontSize: 15, color: COLORS.primary, fontWeight: '600' },
  nextBtn: {
    backgroundColor: COLORS.primary, borderRadius: 16, padding: 18,
    alignItems: 'center', marginBottom: 40, marginTop: 16,
  },
  nextBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
});
