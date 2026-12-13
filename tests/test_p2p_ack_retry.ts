/**
 * RHIA Atomic Core Verification Test: p2p_ack_retry
 * 100% Zero-dependency unit tests for ACK verification and backoff retry logic.
 * © 2026 mitsuhiro.akashi
 */

import { evaluateAckRetry } from '../atomic-core/p2p_ack_retry';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

// 1. 正常系: ACK受信済みの場合（即座に DELIVERED になるか）
const deliveredCase = evaluateAckRetry({
  payload: { packetId: 'PKT-101', ackReceived: true, attemptCount: 1, jitterFactor: 0.5 },
  config: { maxRetries: 4, baseDelayMs: 250 },
  options: { trace: true },
});
assert(deliveredCase.ok === true, 'deliveredCase.ok should be true');
assert(deliveredCase.result?.action === 'DELIVERED', 'action should be DELIVERED');
assert(deliveredCase.result?.waitMs === 0, 'waitMs should be 0 when delivered');
assert(deliveredCase.result?.ackToken === 'ACK:PKT-101', 'ackToken format mismatch');
assert(deliveredCase.trace?.length === 1, 'trace should record confirmation');

// 2. 正常系: ACK未達時の指数バックオフ＋ゆらぎ計算（attemptCount=1, base=200 -> exp=400, jitter=1.0 -> 400ms）
const retryCase = evaluateAckRetry({
  payload: { packetId: 'PKT-102', ackReceived: false, attemptCount: 1, jitterFactor: 1.0 },
  config: { maxRetries: 4, baseDelayMs: 200, maxDelayMs: 3000 },
  options: { trace: true },
});
assert(retryCase.ok === true, 'retryCase.ok should be true');
assert(retryCase.result?.action === 'RETRY_SCHEDULED', 'action should be RETRY_SCHEDULED');
assert(retryCase.result?.nextAttempt === 2, 'nextAttempt should increment to 2');
assert(retryCase.result?.waitMs === 400, 'waitMs should be 400ms');

// 3. 境界値: 最大リトライ回数（maxRetries）に達した場合は破棄（DROPPED_MAX_RETRIES）
const droppedCase = evaluateAckRetry({
  payload: { packetId: 'PKT-103', ackReceived: false, attemptCount: 3, jitterFactor: 0.2 },
  config: { maxRetries: 3 },
});
assert(droppedCase.ok === true, 'droppedCase.ok should be true');
assert(droppedCase.result?.action === 'DROPPED_MAX_RETRIES', 'action should be DROPPED_MAX_RETRIES');
assert(droppedCase.result?.waitMs === 0, 'waitMs should be 0 when dropped');

// 4. 異常系: jitterFactor が範囲外（1.5）または packetId 空文字のエラーガード
const badJitter = evaluateAckRetry({
  payload: { packetId: 'PKT-104', ackReceived: false, attemptCount: 0, jitterFactor: 1.5 },
  config: {},
});
assert(badJitter.ok === false, 'out-of-range jitterFactor should fail');
assert(badJitter.error?.code === 'INVALID_INPUT', 'should return INVALID_INPUT');

const emptyId = evaluateAckRetry({
  payload: { packetId: '', ackReceived: false, attemptCount: 0, jitterFactor: 0.5 },
  config: {},
});
assert(emptyId.ok === false, 'empty packetId should fail');
assert(emptyId.error?.code === 'INVALID_INPUT', 'should return INVALID_INPUT');

console.log('✅ Verified Asset: p2p_ack_retry passed all unit tests.');
