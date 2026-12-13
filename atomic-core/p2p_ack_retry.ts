/**
 * RHIA Atomic Core Module: p2p_ack_retry
 * Pure, zero-dependency ACK verification and randomized backoff retry engine.
 * © 2026 mitsuhiro.akashi
 */

import { AtomicInput, AtomicOutput } from './types';

export interface AckRetryPayload {
  packetId: string;
  ackReceived: boolean;
  attemptCount: number;
  jitterFactor: number; // 0.0 to 1.0 random seed injected by orchestrator
}

export interface AckRetryConfig {
  maxRetries?: number;     // Maximum retry attempts (default: 4)
  baseDelayMs?: number;    // Initial wait time in ms (default: 250ms)
  maxDelayMs?: number;     // Cap for backoff delay in ms (default: 3000ms)
}

export type RetryAction = 'DELIVERED' | 'RETRY_SCHEDULED' | 'DROPPED_MAX_RETRIES';

export interface AckRetryResult {
  action: RetryAction;
  nextAttempt: number;
  waitMs: number;
  ackToken: string;
}

export function evaluateAckRetry(
  input: AtomicInput<AckRetryPayload, AckRetryConfig>
): AtomicOutput<AckRetryResult> {
  const { payload, config, options } = input;
  const traceEnabled = Boolean(options?.trace);
  const trace: string[] = [];

  if (!payload || typeof payload.packetId !== 'string' || payload.packetId.length === 0) {
    return {
      ok: false,
      result: null,
      error: { code: 'INVALID_INPUT', message: 'packetId must be a non-empty string.' },
    };
  }

  if (
    typeof payload.attemptCount !== 'number' ||
    payload.attemptCount < 0 ||
    typeof payload.jitterFactor !== 'number' ||
    payload.jitterFactor < 0 ||
    payload.jitterFactor > 1
  ) {
    return {
      ok: false,
      result: null,
      error: { code: 'INVALID_INPUT', message: 'attemptCount >= 0 and jitterFactor in [0, 1] required.' },
    };
  }

  const maxRetries = config?.maxRetries ?? 4;
  const baseDelayMs = config?.baseDelayMs ?? 250;
  const maxDelayMs = config?.maxDelayMs ?? 3000;
  const ackToken = `ACK:${payload.packetId}`;

  if (payload.ackReceived) {
    if (traceEnabled) trace.push(`Packet [${payload.packetId}]: ACK confirmed on attempt ${payload.attemptCount}.`);
    return {
      ok: true,
      result: { action: 'DELIVERED', nextAttempt: payload.attemptCount, waitMs: 0, ackToken },
      error: null,
      ...(traceEnabled ? { trace } : {}),
    };
  }

  if (payload.attemptCount >= maxRetries) {
    if (traceEnabled) trace.push(`Packet [${payload.packetId}]: reached maxRetries (${maxRetries}). Dropping.`);
    return {
      ok: true,
      result: { action: 'DROPPED_MAX_RETRIES', nextAttempt: payload.attemptCount, waitMs: 0, ackToken },
      error: null,
      ...(traceEnabled ? { trace } : {}),
    };
  }

  // 混雑時の衝突回避（指数バックオフ + ランダムゆらぎ）
  const expBackoff = Math.min(maxDelayMs, baseDelayMs * Math.pow(2, payload.attemptCount));
  const waitMs = Math.round(expBackoff * (0.5 + payload.jitterFactor * 0.5));
  const nextAttempt = payload.attemptCount + 1;

  if (traceEnabled) {
    trace.push(`Packet [${payload.packetId}]: no ACK. Scheduling retry #${nextAttempt} in ${waitMs}ms.`);
  }

  return {
    ok: true,
    result: { action: 'RETRY_SCHEDULED', nextAttempt, waitMs, ackToken },
    error: null,
    ...(traceEnabled ? { trace } : {}),
  };
}
