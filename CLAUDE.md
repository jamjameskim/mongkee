# Mongkee (멍스타그램) — Claude Code 작업 가이드

강아지 산책 기록 + 게이미피케이션 앱. 산책 주기에 따라 강아지 캐릭터가 변하고, 친구와 공유할 수 있다.

---

## 프로젝트 스택

| 역할 | 선택 | 이유 |
|------|------|------|
| 앱 프레임워크 | React Native + Expo 54 (expo-router v6) | iOS/Android 동시 개발 |
| 백엔드 | Supabase | 인증·DB·Storage 통합 |
| 상태 관리 | Zustand | 경량, 보일러플레이트 없음 |
| 캐릭터 | React Native Animated (→ 추후 Lottie 교체) | 에셋 준비 전 임시 |
| 지도 | react-native-maps | 산책 경로 표시 |

---

## 디렉토리 구조

```
app/
  _layout.tsx          ← 루트 레이아웃. 온보딩 완료 여부에 따라 탭 or 온보딩 분기
  (tabs)/
    _layout.tsx        ← 하단 탭바 4개 (홈/산책/꾸미기/친구)
    index.tsx          ← 홈: 강아지 상태 + 주간 현황 + 광고 배너 + 산책 CTA
    walk.tsx           ← 산책 탭: 기록 리스트 + 시작 버튼
    customize.tsx      ← 꾸미기: 의상/액세서리/배경 아이템 그리드
    friends.tsx        ← 친구: 코드 공유, 친구 목록, 응원 기능
  onboarding/
    index.tsx          ← 4단계 온보딩 (견종→색상→이름→보호자닉네임)
  walk/
    active.tsx         ← GPS 트래킹 실화면 (fullScreenModal)
    result.tsx         ← 산책 결과 + 상태 변화 + 공유 (modal)

components/
  dog/
    DogCharacter.tsx   ← 견종×색상×상태 조합 캐릭터 컴포넌트

constants/
  index.ts             ← BREEDS, COLORS_MAP, STATUS_CONFIG, 코인 상수 전체

lib/
  supabase.ts          ← Supabase 클라이언트 (환경변수로 주입)
  dogStatus.ts         ← 상태 계산, 코인 계산, 거리 포맷, 주간 현황

store/
  useAppStore.ts       ← Zustand 전역 스토어 (user, dog, recentWalks, activeWalk)

types/
  index.ts             ← User, Dog, WalkSession, Item, Friendship 등 전체 타입
```

---

## 환경 변수 설정

프로젝트 루트에 `.env.local` 생성:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Supabase 프로젝트 없으면 [supabase.com](https://supabase.com) 에서 무료로 생성.

---

## 로컬 실행

```bash
npm install --legacy-peer-deps
npx expo start          # QR코드로 Expo Go 앱 연결
npx expo start --ios    # iOS 시뮬레이터 (Xcode 필요)
npx expo start --web    # 웹 브라우저 (http://localhost:8081)
```

> **주의:** 패키지 설치 시 반드시 `--legacy-peer-deps` 플래그 사용. Expo 54 peer dep 충돌 있음.

---

## 핵심 도메인 로직

### 강아지 상태 계산 (`lib/dogStatus.ts`)

직전 7일 유효 산책 세션 수로 상태 결정:

| 횟수 | 상태 | 이모지 |
|------|------|--------|
| 6회+ | PEAK (최고조) | ⭐ |
| 4~5회 | ACTIVE (활기참) | 😊 |
| 2~3회 | NORMAL (보통) | 😐 |
| 1회 | DOWN (처짐) | 😟 |
| 0회 | NEGLECT (방치됨) | 😴 |

상태는 앱 포그라운드 진입 시 / 산책 종료 직후 / 자정에 재계산.

### 산책 유효성 판정

```
is_valid = duration_sec >= 300 OR step_count >= 500
```

유효하지 않으면 기록은 저장되지만 상태 계산 횟수에 미반영.

### 코인 계산

```
base = 10
+ 1km당 +5
+ 20분 이상 +5, 40분 이상 +10 (중복 안됨)
+ 연속 산책 n일째 +n (최대 +7)
```

### 거리 계산

Haversine 공식으로 GPS 좌표 간 거리 계산. 연속 좌표 간 500m 이상 점프는 이상치로 제외.

---

## 캐릭터 에셋 구조

현재: React Native 도형(View) + 이모지로 임시 구현.  
추후: Lottie JSON으로 교체 예정.

**견종 4종** (믹스견 제외): 말티즈, 시바이누, 웰시코기, 골든리트리버  
**색상 7종**: 흰색(C01), 연한갈색(C02), 진갈색(C03), 검정(C04), 회색(C05), 검/흰얼룩(C06), 갈/흰얼룩(C07)

Lottie 교체 시 `components/dog/DogCharacter.tsx` 의 임시 View 렌더링을 `LottieView`로 교체하면 됨. 색상 tinting은 `colorFilters` prop 활용.

---

## Supabase DB 스키마

```sql
-- 실행 순서대로

create table users (
  id uuid primary key default gen_random_uuid(),
  auth_provider text not null,
  auth_id text not null,
  nickname text not null,
  avatar_url text,
  friend_code text unique not null,
  coin_balance integer default 0,
  level integer default 1,
  experience integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table dogs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  name text not null,
  breed text not null check (breed in ('maltese','shiba','corgi','golden')),
  color_code text not null check (color_code in ('C01','C02','C03','C04','C05','C06','C07')),
  current_status text not null default 'NORMAL'
    check (current_status in ('PEAK','ACTIVE','NORMAL','DOWN','NEGLECT')),
  status_updated_at timestamptz default now(),
  created_at timestamptz default now()
);

create table walk_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  dog_id uuid references dogs(id) on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz,
  duration_sec integer not null default 0,
  distance_meters integer not null default 0,
  step_count integer not null default 0,
  is_valid boolean not null default false,
  coin_earned integer not null default 0,
  route_path jsonb default '[]',
  created_at timestamptz default now()
);

create table items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('outfit','accessory','background')),
  unlock_type text not null check (unlock_type in ('free','coin','level','season','paid')),
  coin_price integer,
  level_required integer,
  price_krw integer,
  image_url text,
  is_active boolean default true
);

create table user_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  item_id uuid references items(id),
  acquired_at timestamptz default now(),
  is_equipped boolean default false,
  equip_slot text check (equip_slot in ('outfit','accessory','background')),
  unique(user_id, item_id)
);

create table friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references users(id) on delete cascade,
  receiver_id uuid references users(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending','accepted','rejected','blocked')),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(requester_id, receiver_id)
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  data jsonb default '{}',
  is_read boolean default false,
  created_at timestamptz default now()
);
```

---

## 수익 모델

- **Phase 1:** AdMob 광고 (홈 배너, 산책 결과 인터스티셜)
- **Phase 2:** 애견용품 커머스 연계 (꾸미기 의상 → 실제 상품 연결)

---

## 현재 상태 / 알려진 이슈

- **친구 기능:** 현재 목업 데이터로 UI만 구현. Supabase 연동 후 실제 구현 필요.
- **캐릭터:** 도형+이모지 임시 구현. 디자이너 에셋(Lottie) 납품 후 교체.
- **GPS 트래킹:** 웹에서는 동작 안 함. 실제 기기(Expo Go) 에서 테스트 필요.
- **expo-linking 버전 경고:** `npm install expo-linking@~8.0.12 --legacy-peer-deps` 로 해소 가능하나 기능 영향 없음.
- **Supabase 미연동:** 현재 AsyncStorage 로컬 저장만 사용. `.env.local` 키 입력 후 각 화면 API 연동 작업 필요.
