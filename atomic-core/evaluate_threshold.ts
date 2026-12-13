/**
 * RHIA Atomic Core Module: evaluate_threshold
 * Pure, zero-dependency threshold evaluation engine.
 * © 2026 mitsuhiro.akashi
 */

import { AtomicInput, AtomicOutput } from './types';

export type ComparisonOperator = '>' | '>=' | '<' | '<=' | '==';

export interface ThresholdPayload {
  value: number;
}

export interface ThresholdConfig {
  operator: ComparisonOperator;
  threshold: number;
  label?: string;
}

export interface ThresholdResult {
  passed: boolean;
  delta: number;
}

const VALID_OPERATORS: readonly ComparisonOperator[] = ['>', '>=', '<', '<=', '=='];

export function evaluateThreshold(
  input: AtomicInput<ThresholdPayload, ThresholdConfig>
): AtomicOutput<ThresholdResult> {
  const { payload, config, options } = input;
  const traceEnabled = Boolean(options?.trace);
  const trace: string[] = [];

  if (typeof payload?.value !== 'number' || !Number.isFinite(payload.value)) {
    return {
      ok: false,
      result: null,
      error: { code: 'INVALID_INPUT', message: 'payload.value must be a finite number.' },
    };
  }

  if (typeof config?.threshold !== 'number' || !Number.isFinite(config.threshold)) {
    return {
      ok: false,
      result: null,
      error: { code: 'INVALID_INPUT', message: 'config.threshold must be a finite number.' },
    };
  }

  if (!VALID_OPERATORS.includes(config.operator)) {
    return {
      ok: false,
      result: null,
      error: { code: 'INVALID_OPERATOR', message: `Unsupported operator: ${String(config.operator)}` },
    };
  }

  const label = config.label ?? 'Threshold Rule';
  if (traceEnabled) {
    trace.push(`Rule [${label}]: evaluating ${payload.value} ${config.operator} ${config.threshold}`);
  }

  const delta = Number((payload.value - config.threshold).toFixed(10));
  let passed = false;

  switch (config.operator) {
    case '>':  passed = payload.value > config.threshold; break;
    case '>=': passed = payload.value >= config.threshold; break;
    case '<':  passed = payload.value < config.threshold; break;
    case '<=': passed = payload.value <= config.threshold; break;
    case '==': passed = payload.value === config.threshold; break;
  }

  if (traceEnabled) {
    const sign = delta >= 0 ? `+${delta}` : `${delta}`;
    trace.push(`Delta calculated: ${sign} (passed: ${passed})`);
  }

  return {
    ok: true,
    result: { passed, delta },
    error: null,
    ...(traceEnabled ? { trace } : {}),
  };
}
