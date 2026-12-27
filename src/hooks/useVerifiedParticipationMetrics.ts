'use client';

import { useEffect, useState } from 'react';
import type { VerifiedParticipationMetrics } from '@/lib/research-opportunities-store';

export interface VerifiedMetricsState {
  loading: boolean;
  available: boolean;
  metrics: VerifiedParticipationMetrics | null;
}

export function useVerifiedParticipationMetrics(): VerifiedMetricsState {
  const [state, setState] = useState<VerifiedMetricsState>({
    loading: true,
    available: false,
    metrics: null,
  });

  useEffect(() => {
    let cancelled = false;
    fetch('/api/research-opportunities/metrics', { cache: 'no-store' })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (cancelled) return;
        if (res.ok && json?.success && json.data) {
          setState({ loading: false, available: true, metrics: json.data });
        } else {
          setState({ loading: false, available: false, metrics: null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({ loading: false, available: false, metrics: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

/**
 * Formats a database-verified participation counter honestly:
 * - While loading: "..."
 * - If DB unreachable: "Status Unavailable" (never fabricates a number or fake 0)
 * - If verified DB count === 0: displays "0 Verified" (with caller's sublabel e.g. "Registration Open" / "Awaiting Verified Contributions")
 * - If verified DB count > 0: displays exact integer string
 */
export function formatVerifiedDbCount(
  state: VerifiedMetricsState,
  selector: (m: VerifiedParticipationMetrics) => number,
  zeroDisplay = '0'
): string {
  if (state.loading) return '…';
  if (!state.available || !state.metrics) return 'Unavailable';
  const val = selector(state.metrics);
  return val === 0 ? zeroDisplay : val.toLocaleString();
}
