type CaptureContext = {
  extra?: Record<string, unknown>;
};

/**
 * Monitoring facade kept Sentry-free on the critical path so Expo Go / Metro
 * can boot even when @sentry/react-native native pieces are unavailable.
 * Wire Sentry back in for EAS production builds when DSN + native plugin are set.
 */
export function initMonitoring() {
  // no-op in Expo Go / local until a production native build enables Sentry
}

export function captureException(
  error: unknown,
  _context?: CaptureContext,
): void {
  if (__DEV__) {
    console.error('[monitoring]', error);
  }
}

export function wrapRootComponent<T>(component: T): T {
  return component;
}
