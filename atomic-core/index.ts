/**
 * RHIA Atomic Core Standard v1.0 - Public Entry Point
 * Zero-friction export hub for all verified atomic modules.
 * © 2026 mitsuhiro.akashi
 */

export * from './types';

export {
  evaluateThreshold,
  type ComparisonOperator,
  type ThresholdPayload,
  type ThresholdConfig,
  type ThresholdResult,
} from './evaluate_threshold';

export {
  mergeGossipMessages,
  type GossipMessage,
  type GossipMergePayload,
  type GossipMergeConfig,
  type GossipMergeResult,
} from './p2p_gossip_merge';

export {
  codecAcousticFsk,
  type AcousticCodecPayload,
  type AcousticCodecConfig,
  type AcousticCodecResult,
} from './acoustic_fsk_codec';

export {
  evaluateAckRetry,
  type AckRetryPayload,
  type AckRetryConfig,
  type RetryAction,
  type AckRetryResult,
} from './p2p_ack_retry';

export {
  estimateMeshLatency,
  type MeshLatencyPayload,
  type MeshLatencyConfig,
  type MeshLatencyResult,
} from './estimate_mesh_latency';

export {
  handleEventLog,
  type EventLogEntry,
  type EventLogPayload,
  type EventLogResult,
} from './p2p_event_log';

export {
  stabilizeGeoPoint,
  type GeoPoint,
  type GeoStabilizerPayload,
  type GeoStabilizerConfig,
  type GeoStabilizerResult,
} from './geo_stabilizer';

import { evaluateThreshold } from './evaluate_threshold';
import { mergeGossipMessages } from './p2p_gossip_merge';
import { codecAcousticFsk } from './acoustic_fsk_codec';
import { evaluateAckRetry } from './p2p_ack_retry';
import { estimateMeshLatency } from './estimate_mesh_latency';
import { handleEventLog } from './p2p_event_log';
import { stabilizeGeoPoint } from './geo_stabilizer';
import { AtomicModule } from './types';

// AI Orchestrator や Human-IF がモジュールID文字列から動的に呼び出すための標準レジストリ
export const ATOMIC_REGISTRY: Record<string, AtomicModule<any, any, any>> = {
  evaluate_threshold: evaluateThreshold,
  p2p_gossip_merge: mergeGossipMessages,
  acoustic_fsk_codec: codecAcousticFsk,
  p2p_ack_retry: evaluateAckRetry,
  estimate_mesh_latency: estimateMeshLatency,
  p2p_event_log: handleEventLog,
  geo_stabilizer: stabilizeGeoPoint,
};
