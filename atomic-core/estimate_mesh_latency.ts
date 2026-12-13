/**
 * RHIA Atomic Core Module: estimate_mesh_latency
 * Pure, zero-dependency propagation lag estimator for offline P2P gossip networks.
 * © 2026 mitsuhiro.akashi
 */

import { AtomicInput, AtomicOutput } from './types';

export interface MeshLatencyPayload {
  areaSqMeters: number;   // 会場面積 (㎡)
  nodeCount: number;      // 参加人数・端末台数 (人/台)
}

export interface MeshLatencyConfig {
  commRadiusMeters?: number;     // 通信有効半径 (m, default: 2.5m)
  walkSpeedMps?: number;         // 平均歩行速度 (m/s, default: 1.2m/s)
  handshakeSeconds?: number;     // 1回のすれ違い同期にかかる時間 (s, default: 2.0s)
}

export interface MeshLatencyResult {
  densityPerSqMeter: number;
  avgEncounterIntervalSec: number;
  estimatedHops: number;
  totalPropagationSec: number;
  viability: 'REALTIME_LIKE' | 'PRACTICAL' | 'HIGH_DELAY';
}

export function estimateMeshLatency(
  input: AtomicInput<MeshLatencyPayload, MeshLatencyConfig>
): AtomicOutput<MeshLatencyResult> {
  const { payload, config, options } = input;
  const traceEnabled = Boolean(options?.trace);
  const trace: string[] = [];

  if (
    typeof payload?.areaSqMeters !== 'number' ||
    payload.areaSqMeters <= 0 ||
    typeof payload?.nodeCount !== 'number' ||
    payload.nodeCount < 2
  ) {
    return {
      ok: false,
      result: null,
      error: { code: 'INVALID_INPUT', message: 'areaSqMeters > 0 and nodeCount >= 2 required.' },
    };
  }

  const radius = config?.commRadiusMeters ?? 2.5;
  const speed = config?.walkSpeedMps ?? 1.2;
  const handshakeSec = config?.handshakeSeconds ?? 2.0;

  if (radius <= 0 || speed <= 0 || handshakeSec < 0) {
    return {
      ok: false,
      result: null,
      error: { code: 'INVALID_CONFIG', message: 'radius > 0, speed > 0, and handshakeSec >= 0 required.' },
    };
  }

  // 2Dランダムウォーク衝突モデル（相対速度 ≈ √2 * v, 衝突断面積 = 2 * radius）
  const density = payload.nodeCount / payload.areaSqMeters;
  const relativeSpeed = Math.SQRT2 * speed;
  const sweepAreaPerSec = 2 * radius * relativeSpeed;
  const encounterRate = density * sweepAreaPerSec;
  const avgEncounterIntervalSec = Number((1 / encounterRate).toFixed(2));

  // ゴシップ伝播ステップ数（2の累乗拡散: log2(N) + 収束係数）
  const estimatedHops = Number((Math.log2(payload.nodeCount) * 1.4).toFixed(1));
  const totalPropagationSec = Math.round(estimatedHops * (avgEncounterIntervalSec + handshakeSec));

  let viability: MeshLatencyResult['viability'] = 'HIGH_DELAY';
  if (totalPropagationSec <= 45) viability = 'REALTIME_LIKE';
  else if (totalPropagationSec <= 180) viability = 'PRACTICAL';

  if (traceEnabled) {
    trace.push(`Density: ${density.toFixed(4)} nodes/m², Encounter interval: ${avgEncounterIntervalSec}s`);
    trace.push(`Estimated propagation: ${estimatedHops} steps -> ~${totalPropagationSec}s (${viability})`);
  }

  return {
    ok: true,
    result: {
      densityPerSqMeter: Number(density.toFixed(6)),
      avgEncounterIntervalSec,
      estimatedHops,
      totalPropagationSec,
      viability,
    },
    error: null,
    ...(traceEnabled ? { trace } : {}),
  };
}
