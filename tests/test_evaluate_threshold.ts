/**
 * RHIA Atomic Core Verification Test: evaluate_threshold
 * 100% Zero-dependency unit tests (runs in Node, Bun, Deno, Browser).
 * © 2026 mitsuhiro.akashi
 */

import { evaluateThreshold } from '../atomic-core/evaluate_threshold';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

// 1. 正常系: >= 演算子とトレース出力の検証
const passCase = evaluateThreshold({
  payload: { value: 75 },
  config: { operator: '>=', threshold: 70, label: 'Pass Criteria' },
  options: { trace: true },
});
assert(passCase.ok === true, 'passCase.ok should be true');
assert(passCase.result?.passed === true && passCase.result?.delta === 5, 'passCase result mismatch');
assert(passCase.error === null, 'passCase.error should be null');
assert(passCase.trace?.length === 2, 'passCase trace should have 2 entries');

// 2. 境界値: ちょうどの値（delta = 0）の検証
const boundaryExact = evaluateThreshold({
  payload: { value: 70 },
  config: { operator: '>', threshold: 70 },
});
assert(boundaryExact.ok === true, 'boundaryExact.ok should be true');
assert(boundaryExact.result?.passed === false && boundaryExact.result?.delta === 0, 'boundaryExact mismatch');
assert(boundaryExact.trace === undefined, 'trace should be undefined when disabled');

// 3. 浮動小数点の誤差吸収検証
const floatCase = evaluateThreshold({
  payload: { value: 0.3 },
  config: { operator: '==', threshold: 0.3 },
});
assert(floatCase.ok === true && floatCase.result?.passed === true, 'floatCase should pass');

// 4. 異常系: NaN / Infinity 入力時のエラーガード
const nanCase = evaluateThreshold({
  payload: { value: Number.NaN },
  config: { operator: '>=', threshold: 70 },
});
assert(nanCase.ok === false && nanCase.result === null, 'nanCase should fail cleanly');
assert(nanCase.error?.code === 'INVALID_INPUT', 'nanCase error code mismatch');

const infCase = evaluateThreshold({
  payload: { value: 50 },
  config: { operator: '>=', threshold: Number.POSITIVE_INFINITY },
});
assert(infCase.ok === false && infCase.error?.code === 'INVALID_INPUT', 'infCase error code mismatch');

// 5. 異常系: 不正な演算子指定時のエラーガード
const badOpCase = evaluateThreshold({
  payload: { value: 50 },
  config: { operator: '!=' as never, threshold: 70 },
});
assert(badOpCase.ok === false && badOpCase.error?.code === 'INVALID_OPERATOR', 'badOpCase error code mismatch');

console.log('✅ Verified Asset: evaluate_threshold passed all unit tests.');
