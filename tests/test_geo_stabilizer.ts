/**
 * RHIA Atomic Core Verification Test: geo_stabilizer
 * Functional tests + Article VII Dependency & Purity Audit (Zero external deps).
 * © 2026 mitsuhiro.akashi
 */

import { stabilizeGeoPoint, GeoPoint } from '../atomic-core/geo_stabilizer';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

const basePoint: GeoPoint = {
  lat: 35.56142,
  lon: 139.71604,
  accuracyMeters: 8,
  ts: 1797140000000,
};

// 1. 正常系: 高精度GPS座標の受け入れと区画グリッドへの丸め補正（GRID:35.5614,139.7160）
const validCase = stabilizeGeoPoint({
  payload: { current: basePoint },
  config: { maxAccuracyMeters: 15, gridStepDeg: 0.0001 },
  options: { trace: true },
});
assert(validCase.ok === true, 'validCase.ok should be true');
assert(validCase.result?.accepted === true, 'high accuracy point should be accepted');
assert(validCase.result?.stabilizedLoc === 'GRID:35.5614,139.7160', 'grid snap mismatch');
assert(validCase.trace?.length === 1, 'trace should record snapped location');

// 2. 境界・異常系フィルタ: 誤差半径（accuracyMeters）がしきい値を超えた場合の足切り
const noisyPoint: GeoPoint = { ...basePoint, accuracyMeters: 25 };
const lowAccCase = stabilizeGeoPoint({
  payload: { current: noisyPoint },
  config: { maxAccuracyMeters: 15 },
  options: { trace: true },
});
assert(lowAccCase.ok === true, 'lowAccCase.ok should be true');
assert(lowAccCase.result?.accepted === false, 'noisy point should be rejected');
assert(lowAccCase.result?.rejectReason === 'LOW_ACCURACY', 'rejectReason should be LOW_ACCURACY');

// 3. 物理速度フィルタ: 1秒後に約110mワープ（110m/s > 5.0m/s）したマルチパス異常値の除外
const teleportPoint: GeoPoint = {
  lat: 35.56242, // 約111m北へジャンプ
  lon: 139.71604,
  accuracyMeters: 6,
  ts: 1797140001000, // わずか1秒後
};
const jumpCase = stabilizeGeoPoint({
  payload: { current: teleportPoint, previous: basePoint },
  config: { maxSpeedMps: 5.0 },
  options: { trace: true },
});
assert(jumpCase.ok === true, 'jumpCase.ok should be true');
assert(jumpCase.result?.accepted === false, 'teleport jump should be rejected');
assert(jumpCase.result?.rejectReason === 'SPEED_JUMP', 'rejectReason should be SPEED_JUMP');

// 4. 異常系: 範囲外の緯度経度（lat = 120）入力時のエラーガード
const invalidCoordCase = stabilizeGeoPoint({
  payload: { current: { lat: 120, lon: 139.7, accuracyMeters: 5, ts: 1000 } },
  config: {},
});
assert(invalidCoordCase.ok === false, 'out-of-range latitude must fail');
assert(invalidCoordCase.error?.code === 'INVALID_INPUT', 'should return INVALID_INPUT');

// 5. 第七条（Article VII）依存関係・純粋性監査（Dependency & Purity Audit）
const origDateNow = Date.now;
const origRandom = Math.random;
try {
  Date.now = () => { throw new Error('Forbidden API: Date.now() called inside atomic-core'); };
  Math.random = () => { throw new Error('Forbidden API: Math.random() called inside atomic-core'); };

  const pureRun = stabilizeGeoPoint({
    payload: { current: basePoint },
    config: {},
  });
  assert(pureRun.ok === true && pureRun.result?.stabilizedLoc === 'GRID:35.5614,139.7160', 'Audit failed: non-pure dependency');
} finally {
  Date.now = origDateNow;
  Math.random = origRandom;
}

console.log('✅ Verified Asset & Dependency Audit Passed: geo_stabilizer');
