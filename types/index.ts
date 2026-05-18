import type { BreedId, ColorId, DogStatus } from '../constants';

export interface User {
  id: string;
  nickname: string;
  avatar_url: string | null;
  friend_code: string;
  coin_balance: number;
  level: number;
  experience: number;
  created_at: string;
}

export interface Dog {
  id: string;
  user_id: string;
  name: string;
  breed: BreedId;
  color_code: ColorId;
  current_status: DogStatus;
  status_updated_at: string;
  created_at: string;
}

export interface WalkSession {
  id: string;
  user_id: string;
  dog_id: string;
  started_at: string;
  ended_at: string | null;
  duration_sec: number;
  distance_meters: number;
  step_count: number;
  is_valid: boolean;
  coin_earned: number;
  route_path: RoutePoint[];
  created_at: string;
}

export interface RoutePoint {
  lat: number;
  lng: number;
  timestamp: number;
}

export interface Item {
  id: string;
  name: string;
  category: 'outfit' | 'accessory' | 'background';
  unlock_type: 'free' | 'coin' | 'level' | 'season' | 'paid';
  coin_price: number | null;
  level_required: number | null;
  image_url: string | null;
  is_active: boolean;
}

export interface UserItem {
  id: string;
  user_id: string;
  item_id: string;
  acquired_at: string;
  is_equipped: boolean;
  equip_slot: 'outfit' | 'accessory' | 'background' | null;
  item?: Item;
}

export interface Friendship {
  id: string;
  requester_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'rejected' | 'blocked';
  created_at: string;
  friend?: User & { dog?: Dog };
}

export interface ActiveWalkState {
  sessionId: string | null;
  startedAt: number | null;
  durationSec: number;
  distanceMeters: number;
  stepCount: number;
  routePath: RoutePoint[];
  isTracking: boolean;
}
