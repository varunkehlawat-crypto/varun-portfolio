import { useSyncExternalStore } from 'react';
import type { ParticleShapeId } from '@/src/config/particleScene.config';

interface ParticleUiState {
  activeShape: ParticleShapeId;
  manualLock: boolean;
  introReplayToken: number;
}

let state: ParticleUiState = {
  activeShape: 'sphere',
  manualLock: false,
  introReplayToken: 0,
};

const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function setScrollShape(shape: ParticleShapeId): void {
  if (state.manualLock || state.activeShape === shape) return;
  state = { ...state, activeShape: shape };
  emit();
}

export function setManualShape(shape: ParticleShapeId): void {
  if (state.activeShape === shape && state.manualLock) return;
  state = { ...state, activeShape: shape, manualLock: true };
  emit();
}

export function clearManualShape(): void {
  if (!state.manualLock) return;
  state = { ...state, manualLock: false };
  emit();
}

export function triggerIntroReplay(): void {
  state = { ...state, introReplayToken: state.introReplayToken + 1 };
  emit();
}

export function getParticleShapeSnapshot(): ParticleShapeId {
  return state.activeShape;
}

export function getIntroReplaySnapshot(): number {
  return state.introReplayToken;
}

export function subscribeParticleStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useParticleShape(): ParticleShapeId {
  return useSyncExternalStore(
    subscribeParticleStore,
    getParticleShapeSnapshot,
    () => 'sphere'
  );
}

export function useIntroReplayToken(): number {
  return useSyncExternalStore(
    subscribeParticleStore,
    getIntroReplaySnapshot,
    () => 0
  );
}
