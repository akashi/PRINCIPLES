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

import { evaluateThreshold } from './evaluate_threshold';
import { AtomicModule } from './types';

// AI Orchestrator や Human-IF がモジュールID文字列から動的に呼び出すための標準レジストリ
export const ATOMIC_REGISTRY: Record<string, AtomicModule<any, any, any>> = {
  evaluate_threshold: evaluateThreshold,
};
