import { create } from 'zustand';
import type { User, Dog, WalkSession, ActiveWalkState } from '../types';

interface AppState {
  user: User | null;
  dog: Dog | null;
  recentWalks: WalkSession[];
  activeWalk: ActiveWalkState;
  isOnboarded: boolean;

  setUser: (user: User | null) => void;
  setDog: (dog: Dog | null) => void;
  setRecentWalks: (walks: WalkSession[]) => void;
  setIsOnboarded: (v: boolean) => void;

  startWalk: () => void;
  updateWalkProgress: (patch: Partial<ActiveWalkState>) => void;
  endWalk: () => void;
}

const INITIAL_WALK: ActiveWalkState = {
  sessionId: null,
  startedAt: null,
  durationSec: 0,
  distanceMeters: 0,
  stepCount: 0,
  routePath: [],
  isTracking: false,
};

export const useAppStore = create<AppState>((set) => ({
  user: null,
  dog: null,
  recentWalks: [],
  activeWalk: INITIAL_WALK,
  isOnboarded: false,

  setUser: (user) => set({ user }),
  setDog: (dog) => set({ dog }),
  setRecentWalks: (walks) => set({ recentWalks: walks }),
  setIsOnboarded: (v) => set({ isOnboarded: v }),

  startWalk: () =>
    set({
      activeWalk: {
        ...INITIAL_WALK,
        startedAt: Date.now(),
        isTracking: true,
      },
    }),

  updateWalkProgress: (patch) =>
    set((state) => ({
      activeWalk: { ...state.activeWalk, ...patch },
    })),

  endWalk: () => set({ activeWalk: INITIAL_WALK }),
}));
