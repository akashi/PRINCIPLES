/**
 * RHIA Atomic Core Verification Test: acoustic_fsk_codec
 * 100% Zero-dependency unit tests for ultrasonic FSK encoding/decoding.
 * © 2026 mitsuhiro.akashi
 */

import { codecAcousticFsk } from '../atomic-core/acoustic_fsk_codec';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

// 1. 正常系: 文字列のエンコード（超音波周波数配列への変換）
const message = 'STAFF-A:OK';
const encoded = codecAcousticFsk({
  payload: { mode: 'encode', text: message },
  config: { freqZero: 18000, freqOne: 19000, freqMarker: 17200 },
  options: { trace: true },
});
assert(encoded.ok === true, 'encode should succeed');
assert(Array.isArray(encoded.result?.frequencies), 'frequencies should be an array');
assert(encoded.result?.frequencies?.length === 1 + message.length * 8 + 1, 'tone count should match 8-bit framing + markers');
assert(encoded.trace?.length === 1, 'trace should record encoded tone count');

// 2. 正常系・境界値: 多少の周波数ズレ（マイク/スピーカー誤差 ±80Hz）を含む復調
const noisyTones = encoded.result!.frequencies!.map((f, idx) => f + (idx % 2 === 0 ? 80 : -80));
const decoded = codecAcousticFsk({
  payload: { mode: 'decode', frequencies: noisyTones },
  config: { toleranceHz: 150 },
  options: { trace: true },
});
assert(decoded.ok === true, 'decode with within-tolerance drift should succeed');
assert(decoded.result?.text === message, `decoded text should match "${message}"`);

// 3. 異常系: 許容誤差を超えるノイズ混入時のガード
const corruptedTones = [...encoded.result!.frequencies!];
corruptedTones[3] = 15500; // 範囲外の雑音周波数
const noiseFail = codecAcousticFsk({
  payload: { mode: 'decode', frequencies: corruptedTones },
  config: { toleranceHz: 150 },
});
assert(noiseFail.ok === false, 'corrupted tone should fail');
assert(noiseFail.error?.code === 'NOISE_CORRUPTION', 'should return NOISE_CORRUPTION');

// 4. 異常系: 開始マーカー欠損（途中からの受信）のガード
const noMarkerFail = codecAcousticFsk({
  payload: { mode: 'decode', frequencies: Array(12).fill(18000) },
  config: {},
});
assert(noMarkerFail.ok === false, 'missing start marker should fail');
assert(noMarkerFail.error?.code === 'FRAME_NOT_FOUND', 'should return FRAME_NOT_FOUND');

// 5. 異常系: 非ASCII文字入力時のガード
const nonAsciiFail = codecAcousticFsk({
  payload: { mode: 'encode', text: 'あいう' },
  config: {},
});
assert(nonAsciiFail.ok === false, 'non-ASCII text should fail');
assert(nonAsciiFail.error?.code === 'UNSUPPORTED_CHAR', 'should return UNSUPPORTED_CHAR');

console.log('✅ Verified Asset: acoustic_fsk_codec passed all unit tests.');
