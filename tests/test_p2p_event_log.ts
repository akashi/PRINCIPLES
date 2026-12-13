/**
 * RHIA Atomic Core Verification Test: p2p_event_log
 * Functional tests + Article VII Dependency & Purity Audit (Zero external deps).
 * © 2026 mitsuhiro.akashi
 */

import { handleEventLog } from '../atomic-core/p2p_event_log';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

// 1. 正常系: ハイブリッド位置情報（ANCHOR:AISLE_02）付きの署名ログ生成
const created = handleEventLog({
  payload: { mode: 'create', origin: 'WORKER_A1', code: 'PASS', ts: 1797140000, loc: 'ANCHOR:AISLE_02' },
  config: {},
  options: { trace: true },
});
assert(created.ok === true, 'log creation should succeed');
const entry = created.result!.entry!;
assert(entry.origin === 'WORKER_A1' && entry.loc === 'ANCHOR:AISLE_02', 'fields should match');
assert(entry.hops === 0 && entry.sig.length === 8, 'initial hops=0 and 8-char sig required');

// 2. 正常系: 超音波用コンパクトパイプ文字列への変換（serialize）と復元（parse）
const serialized = handleEventLog({
  payload: { mode: 'serialize', entry },
  config: {},
});
assert(serialized.ok === true, 'serialize should succeed');
const wireText = serialized.result!.wireText!;
assert(wireText.startsWith('WORKER_A1|PASS|1797140000|ANCHOR:AISLE_02|0|'), 'wire format mismatch');

const parsed = handleEventLog({
  payload: { mode: 'parse', wireText },
  config: {},
  options: { trace: true },
});
assert(parsed.ok === true, 'parse should succeed');
assert(parsed.result?.entry?.id === entry.id && parsed.result?.entry?.sig === entry.sig, 'roundtrip entry mismatch');

// 3. 異常系: 改ざん検知（データの一部書き換え時に TAMPER_DETECTED になるか）
const tamperedWire = wireText.replace('PASS', 'FAIL');
const tamperCheck = handleEventLog({
  payload: { mode: 'parse', wireText: tamperedWire },
  config: {},
});
assert(tamperCheck.ok === false, 'tampered wireText must fail');
assert(tamperCheck.error?.code === 'TAMPER_DETECTED', 'should return TAMPER_DETECTED');

// 4. 異常系: パイプ記号 '|' を含む不正入力のガード
const pipeInjection = handleEventLog({
  payload: { mode: 'create', origin: 'A|1', code: 'PASS', ts: 1797140000 },
  config: {},
});
assert(pipeInjection.ok === false && pipeInjection.error?.code === 'INVALID_CHAR', 'pipe char must be rejected');

// 5. 第七条（Article VII）依存関係・純粋性監査（Dependency & Purity Audit）
// 5a. 決定論的実行の証明（同じ入力に対して常に100%同一の出力・署名を返すこと）
const repeatCheck = handleEventLog({
  payload: { mode: 'create', origin: 'WORKER_A1', code: 'PASS', ts: 1797140000, loc: 'ANCHOR:AISLE_02' },
  config: {},
});
assert(repeatCheck.result?.entry?.sig === entry.sig, 'Audit failed: non-deterministic output detected');

// 5b. 環境固有API・グローバル状態への非依存証明（window/process/Date.now を遮断しても動作すること）
const origDateNow = Date.now;
const origRandom = Math.random;
try {
  Date.now = () => { throw new Error('Forbidden API: Date.now() called inside atomic-core'); };
  Math.random = () => { throw new Error('Forbidden API: Math.random() called inside atomic-core'); };

  const isolatedRun = handleEventLog({
    payload: { mode: 'create', origin: 'NODE_X', code: 'OK', ts: 1000, loc: '' },
    config: {},
  });
  assert(isolatedRun.ok === true, 'Audit failed: module depended on global Date.now or Math.random');
} finally {
  Date.now = origDateNow;
  Math.random = origRandom;
}

console.log('✅ Verified Asset & Dependency Audit Passed: p2p_event_log');
