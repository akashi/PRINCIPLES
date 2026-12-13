/**
 * RHIA Atomic Core Verification Test: estimate_mesh_latency
 * 100% Zero-dependency unit tests for mesh propagation lag estimation.
 * © 2026 mitsuhiro.akashi
 */

import { estimateMeshLatency } from '../atomic-core/estimate_mesh_latency';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

// 1. 正常系: 密集した屋内会場（1000㎡ / 100人 -> REALTIME_LIKE）
const denseCase = estimateMeshLatency({
  payload: { areaSqMeters: 1000, nodeCount: 100 },
  config: { commRadiusMeters: 2.5, walkSpeedMps: 1.2, handshakeSeconds: 2.0 },
  options: { trace: true },
});
assert(denseCase.ok === true, 'denseCase.ok should be true');
assert(denseCase.result?.viability === 'REALTIME_LIKE', 'should classify dense venue as REALTIME_LIKE');
assert(denseCase.result!.totalPropagationSec <= 45, 'propagation should be <= 45s');
assert(denseCase.trace?.length === 2, 'trace should contain density and propagation logs');

// 2. 正常系: 大規模フェス・ドーム級（50000㎡ / 2000人 -> PRACTICAL）
const domeCase = estimateMeshLatency({
  payload: { areaSqMeters: 50000, nodeCount: 2000 },
  config: {},
});
assert(domeCase.ok === true, 'domeCase.ok should be true');
assert(domeCase.result?.viability === 'PRACTICAL', 'should classify 2000-node dome as PRACTICAL');
assert(domeCase.result!.totalPropagationSec > 45 && domeCase.result!.totalPropagationSec <= 180, 'should be within 46-180s');

// 3. 正常系: 広大な過疎エリア（50000㎡ / 50人 -> HIGH_DELAY）
const sparseCase = estimateMeshLatency({
  payload: { areaSqMeters: 50000, nodeCount: 50 },
  config: {},
});
assert(sparseCase.ok === true, 'sparseCase.ok should be true');
assert(sparseCase.result?.viability === 'HIGH_DELAY', 'should classify sparse area as HIGH_DELAY');
assert(sparseCase.result!.totalPropagationSec > 180, 'propagation should exceed 180s');

// 4. 異常系: 面積0以下または人数1人以下のエラーガード
const badNodeCount = estimateMeshLatency({
  payload: { areaSqMeters: 1000, nodeCount: 1 },
  config: {},
});
assert(badNodeCount.ok === false, 'nodeCount < 2 should fail');
assert(badNodeCount.error?.code === 'INVALID_INPUT', 'should return INVALID_INPUT');

const badArea = estimateMeshLatency({
  payload: { areaSqMeters: -50, nodeCount: 10 },
  config: {},
});
assert(badArea.ok === false, 'areaSqMeters <= 0 should fail');
assert(badArea.error?.code === 'INVALID_INPUT', 'should return INVALID_INPUT');

// 5. 異常系: 不正な設定値（通信半径0以下）のエラーガード
const badConfig = estimateMeshLatency({
  payload: { areaSqMeters: 1000, nodeCount: 10 },
  config: { commRadiusMeters: 0 },
});
assert(badConfig.ok === false, 'commRadiusMeters <= 0 should fail');
assert(badConfig.error?.code === 'INVALID_CONFIG', 'should return INVALID_CONFIG');

console.log('✅ Verified Asset: estimate_mesh_latency passed all unit tests.');
