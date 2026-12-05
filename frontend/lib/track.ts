'use client';

export type TrackEventType =
  | 'page_view'
  | 'project_live_click'
  | 'project_code_click'
  | 'resume_click';

export function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

/**
 * Lightweight, cookie-free, PII-free event reporter using sendBeacon / keepalive fetch.
 * Fails silently so telemetry never degrades UI or Lighthouse performance.
 */
export function trackEvent(
  eventType: TrackEventType,
  opts?: { path?: string; target?: string },
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload = JSON.stringify({
      eventType,
      path: opts?.path ?? window.location.pathname,
      target: opts?.target,
      deviceType: getDeviceType(),
    });

    if (typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      if (navigator.sendBeacon('/api/track', blob)) return;
    }

    void fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore client telemetry failures
  }
}
