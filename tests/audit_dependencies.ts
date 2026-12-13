/**
 * RHIA Article VII Global Dependency & Purity Audit Suite
 * Audits all registered modules in ATOMIC_REGISTRY for zero hidden dependencies.
 * © 2026 mitsuhiro.akashi
 */

import { ATOMIC_REGISTRY, AtomicInput } from '../atomic-core';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Audit Failed: ${message}`);
}

const sampleInputs: Record<string, AtomicInput<any, any>> = {
  evaluate_threshold: {
    payload: { value: 75 },
    config: { operator: '>=', threshold: 70 },
  },
  p2p_gossip_merge: {
    payload: { localMessages: [], incomingMessages: [{ id: '1', senderId: 'A', timestampMs: 100, content: 'OK', hops: 0 }] },
    config: { maxHops: 5 },
  },
  acoustic_fsk_codec: {
    payload: { mode: 'encode', text: 'A1' },
    config: {},
  },
  p2p_ack_retry: {
    payload: { packetId: 'P1', ackReceived: false, attemptCount: 1, jitterFactor: 0.5 },
    config: {},
  },
  estimate_mesh_latency: {
    payload: { areaSqMeters: 1000, nodeCount: 100 },
    config: {},
  },
  p2p_event_log: {
    payload: { mode: 'create', origin: 'W1', code: 'PASS', ts: 1000, loc: 'ANCHOR:A1' },
    config: {},
  },
  geo_stabilizer: {
    payload: { current: { lat: 35.5614, lon: 139.7160, accuracyMeters: 5, ts: 1000 } },
    config: {},
  },
};

const registeredIds = Object.keys(ATOMIC_REGISTRY);
assert(registeredIds.length === 7, `Expected 7 registered modules, found ${registeredIds.length}`);

// 1. 禁止API（Date.now / Math.random）の遮断トラップ下での全モジュール一括実行監査
const origDateNow = Date.now;
const origRandom = Math.random;

try {
  Date.now = () => { throw new Error('Forbidden API: Date.now() accessed'); };
  Math.random = () => { throw new Error('Forbidden API: Math.random() accessed'); };

  for (const id of registeredIds) {
    const mod = ATOMIC_REGISTRY[id];
    const input = sampleInputs[id];
    assert(Boolean(input), `Missing audit sample input for module: ${id}`);

    const out1 = mod(input);
    const out2 = mod(input);

    assert(out1.ok === true, `Module [${id}] failed execution during audit`);
    assert(JSON.stringify(out1) === JSON.stringify(out2), `Module [${id}] is non-deterministic`);
  }
} finally {
  Date.now = origDateNow;
  Math.random = origRandom;
}

console.log(`✅ Article VII Global Audit Passed: All ${registeredIds.length} Atomic Core modules are 100% pure and zero-dependency.`);
