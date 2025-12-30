import { create } from 'zustand';
import type { CircuitGeoJSON, SectorPerformance } from '../data/track-layouts';

export type PerformanceColor = 'purple' | 'green' | 'yellow' | 'red';
export type Mode = 'qualifying' | 'race';
export type ReplaySpeed = 1 | 2;
export type ViewMode = 'globe' | 'track';

export interface RaceResult {
  qualifying_pos: number;
  qualifying_color: PerformanceColor;
  race_pos: number;
  race_color: PerformanceColor;
}

export interface TimelineStep {
  step: string;
  pos: number;
  color_target: PerformanceColor;
}

export interface DriverResults {
  [raceId: string]: {
    static_final: RaceResult;
    timeline_replay: TimelineStep[];
  };
}

export interface SectorColors {
  sector1: SectorPerformance;
  sector2: SectorPerformance;
  sector3: SectorPerformance;
}

interface F1State {
  // Selection State
  selectedDriver: string | null;
  mode: Mode;
  selectedRaceId: string | null;

  // View State
  viewMode: ViewMode;
  trackData: CircuitGeoJSON | null;
  sectorColors: SectorColors;
  isTransitioning: boolean;

  // Replay State
  isReplayActive: boolean;
  replayStep: number;
  replaySpeed: ReplaySpeed;

  // UI State
  isLoading: boolean;

  // Actions
  setSelectedDriver: (driverId: string | null) => void;
  setMode: (mode: Mode) => void;
  setSelectedRaceId: (raceId: string | null) => void;
  setViewMode: (viewMode: ViewMode) => void;
  setTrackData: (data: CircuitGeoJSON | null) => void;
  setSectorColors: (colors: SectorColors) => void;
  setIsTransitioning: (transitioning: boolean) => void;
  toggleReplay: () => void;
  setReplayStep: (step: number) => void;
  setReplaySpeed: (speed: ReplaySpeed) => void;
  setIsLoading: (loading: boolean) => void;
  resetFilters: () => void;
  returnToGlobe: () => void;
}

export const useF1Store = create<F1State>((set) => ({
  // Initial State
  selectedDriver: null,
  mode: 'race',
  selectedRaceId: null,
  viewMode: 'globe',
  trackData: null,
  sectorColors: { sector1: 'green', sector2: 'green', sector3: 'green' },
  isTransitioning: false,
  isReplayActive: false,
  replayStep: 0,
  replaySpeed: 1,
  isLoading: true,

  // Actions
  setSelectedDriver: (driverId) => set({ selectedDriver: driverId }),
  setMode: (mode) => set({ mode }),
  setSelectedRaceId: (raceId) => set({ selectedRaceId: raceId }),
  setViewMode: (viewMode) => set({ viewMode }),
  setTrackData: (data) => set({ trackData: data }),
  setSectorColors: (colors) => set({ sectorColors: colors }),
  setIsTransitioning: (transitioning) => set({ isTransitioning: transitioning }),
  toggleReplay: () => set((state) => ({
    isReplayActive: !state.isReplayActive,
    replayStep: state.isReplayActive ? 0 : state.replayStep
  })),
  setReplayStep: (step) => set({ replayStep: step }),
  setReplaySpeed: (speed) => set({ replaySpeed: speed }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  resetFilters: () => set({
    selectedDriver: null,
    mode: 'race',
    isReplayActive: false,
    replayStep: 0
  }),
  returnToGlobe: () => set({
    viewMode: 'globe',
    trackData: null,
    isTransitioning: false,
    selectedRaceId: null,
  }),
}));

// Color mapping utility
export const PERFORMANCE_COLORS: Record<PerformanceColor, string> = {
  purple: '#B124E7',
  green: '#00D2BE',
  yellow: '#FFD700',
  red: '#FF3333',
};

// Timeline steps
export const TIMELINE_STEPS = ['Q1', 'Q2', 'Q3_Final', 'Race_Lap1', 'Race_Midpoint', 'Race_Finish'];

// Get color based on position
export function getColorForPosition(pos: number, isQualifying: boolean): PerformanceColor {
  if (pos === 1) return 'purple';
  if (isQualifying) {
    if (pos <= 10) return 'green';
    if (pos <= 15) return 'yellow';
    return 'red';
  } else {
    if (pos <= 10) return 'green';
    if (pos <= 15) return 'yellow';
    return 'red';
  }
}
