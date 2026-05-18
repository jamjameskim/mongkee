import { DOG_STATUS, type DogStatus } from '../constants';
import type { WalkSession } from '../types';

export function calcDogStatus(recentSessions: WalkSession[]): DogStatus {
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

  const validCount = recentSessions.filter(
    (s) => s.is_valid && new Date(s.started_at).getTime() >= sevenDaysAgo
  ).length;

  if (validCount >= 6) return DOG_STATUS.PEAK;
  if (validCount >= 4) return DOG_STATUS.ACTIVE;
  if (validCount >= 2) return DOG_STATUS.NORMAL;
  if (validCount >= 1) return DOG_STATUS.DOWN;
  return DOG_STATUS.NEGLECT;
}

export function calcCoinEarned(
  durationSec: number,
  distanceMeters: number,
  streakDays: number
): number {
  let coin = 10;
  coin += Math.floor(distanceMeters / 1000) * 5;
  if (durationSec >= 2400) coin += 10; // 40분
  else if (durationSec >= 1200) coin += 5; // 20분
  coin += Math.min(streakDays, 7);
  return coin;
}

export function isWalkValid(durationSec: number, stepCount: number): boolean {
  return durationSec >= 300 || stepCount >= 500;
}

// 이번 주 월~일 기준 산책일 배열 반환 (오늘 포함 최근 7일)
export function getWeeklyWalkDays(sessions: WalkSession[]): boolean[] {
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today);
    day.setDate(today.getDate() - (6 - i));
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);

    return sessions.some((s) => {
      if (!s.is_valid) return false;
      const t = new Date(s.started_at).getTime();
      return t >= dayStart.getTime() && t <= dayEnd.getTime();
    });
  });
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s}초`;
  if (s === 0) return `${m}분`;
  return `${m}분 ${s}초`;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}
