export const COLORS = {
  primary: '#FF6B35',
  primaryLight: '#FF8C5A',
  primaryDark: '#E5541F',
  background: '#FFF8F0',
  surface: '#FFFFFF',
  border: '#F0E6D8',
  textPrimary: '#2C1810',
  textSecondary: '#8B6E5A',
  textMuted: '#BFA99A',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  coinGold: '#FFB300',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};

export const BREEDS = [
  { id: 'maltese', label: '말티즈', emoji: '🐩' },
  { id: 'shiba', label: '시바이누', emoji: '🦊' },
  { id: 'corgi', label: '웰시코기', emoji: '🐕' },
  { id: 'golden', label: '골든리트리버', emoji: '🦮' },
] as const;

export type BreedId = typeof BREEDS[number]['id'];

export const COLORS_MAP = [
  { id: 'C01', label: '흰색', hex: '#F5F5F5', hex2: null },
  { id: 'C02', label: '연한 갈색', hex: '#D4A574', hex2: null },
  { id: 'C03', label: '진한 갈색', hex: '#8B4513', hex2: null },
  { id: 'C04', label: '검정', hex: '#2C2C2C', hex2: null },
  { id: 'C05', label: '회색', hex: '#9E9E9E', hex2: null },
  { id: 'C06', label: '검/흰 얼룩', hex: '#2C2C2C', hex2: '#F5F5F5' },
  { id: 'C07', label: '갈/흰 얼룩', hex: '#D4A574', hex2: '#F5F5F5' },
] as const;

export type ColorId = typeof COLORS_MAP[number]['id'];

export const DOG_STATUS = {
  PEAK: 'PEAK',
  ACTIVE: 'ACTIVE',
  NORMAL: 'NORMAL',
  DOWN: 'DOWN',
  NEGLECT: 'NEGLECT',
} as const;

export type DogStatus = keyof typeof DOG_STATUS;

export const STATUS_CONFIG: Record<DogStatus, {
  label: string;
  emoji: string;
  comment: string;
  minWalks: number;
  bgColor: string;
}> = {
  PEAK: {
    label: '최고조',
    emoji: '⭐',
    comment: '저 너무 행복해요! 최고예요 🌟',
    minWalks: 6,
    bgColor: '#FFF3CD',
  },
  ACTIVE: {
    label: '활기참',
    emoji: '😊',
    comment: '오늘도 산책 가요?',
    minWalks: 4,
    bgColor: '#E8F5E9',
  },
  NORMAL: {
    label: '보통',
    emoji: '😐',
    comment: '슬슬 나가고 싶어요...',
    minWalks: 2,
    bgColor: '#F5F5F5',
  },
  DOWN: {
    label: '처짐',
    emoji: '😟',
    comment: '밖에 나가고 싶어요 🥺',
    minWalks: 1,
    bgColor: '#FFF3E0',
  },
  NEGLECT: {
    label: '방치됨',
    emoji: '😴',
    comment: '언제 산책 가요...?',
    minWalks: 0,
    bgColor: '#FAFAFA',
  },
};

export const WALK_MIN_DURATION_SEC = 300; // 5분
export const WALK_MIN_STEPS = 500;

// 코인 계산
export const COIN_BASE = 10;
export const COIN_PER_KM = 5;
export const COIN_BONUS_20MIN = 5;
export const COIN_BONUS_40MIN = 10;
export const COIN_MAX_STREAK_BONUS = 7;
