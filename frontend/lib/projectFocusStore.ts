import { useSyncExternalStore } from 'react';

let focusedProjectId: string | null = null;
const listeners = new Set<() => void>();

/**
 * Sets the currently hovered/focused/tapped project ID so the 3D scene can
 * highlight matching primary tech nodes without re-rendering the page tree.
 */
export function setFocusedProject(projectId: string | null): void {
  if (focusedProjectId === projectId) return;
  focusedProjectId = projectId;
  listeners.forEach((listener) => listener());
}

export function getFocusedProject(): string | null {
  return focusedProjectId;
}

export function subscribeFocusedProject(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useFocusedProject(): string | null {
  return useSyncExternalStore(subscribeFocusedProject, getFocusedProject, () => null);
}
