/**
 * RHIA Atomic Core Verification Test: p2p_gossip_merge
 * 100% Zero-dependency unit tests for N:N gossip synchronization.
 * © 2026 mitsuhiro.akashi
 */

import { mergeGossipMessages, GossipMessage } from '../atomic-core/p2p_gossip_merge';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

const msg1: GossipMessage = {
  id: 'msg_001',
  senderId: 'staff_A',
  timestampMs: 1000,
  content: 'Gate 1 crowded',
  hops: 0,
};

const msg2: GossipMessage = {
  id: 'msg_002',
  senderId: 'staff_B',
  timestampMs: 2000,
  content: 'Water resupply needed at Tunnel B',
  hops: 1,
};

// 1. 正常系: 重複排除 + 未取得メッセージの取り込み + hops増加の検証
const syncCase = mergeGossipMessages({
  payload: {
    localMessages: [msg1],
    incomingMessages: [msg1, msg2],
  },
  config: { maxMessages: 50, maxHops: 10 },
  options: { trace: true },
});

assert(syncCase.ok === true, 'syncCase.ok should be true');
assert(syncCase.result?.addedCount === 1, 'should add only 1 new message (msg_002)');
assert(syncCase.result?.mergedMessages.length === 2, 'total merged messages should be 2');
assert(syncCase.result?.mergedMessages[0].id === 'msg_002', 'newest message should be sorted first');
assert(syncCase.result?.mergedMessages[0].hops === 2, 'hops should increment from 1 to 2');
assert(syncCase.trace?.length === 2, 'trace should record merge and summary');

// 2. 境界値: maxHops に達したメッセージの破棄検証
const expiredHopMsg: GossipMessage = { ...msg2, id: 'msg_old', hops: 5 };
const hopLimitCase = mergeGossipMessages({
  payload: { localMessages: [], incomingMessages: [expiredHopMsg] },
  config: { maxHops: 5 },
});
assert(hopLimitCase.ok === true, 'hopLimitCase.ok should be true');
assert(hopLimitCase.result?.addedCount === 0, 'message at maxHops should be dropped');

// 3. 境界値: maxMessages 上限での古いメッセージ切り捨て検証
const capCase = mergeGossipMessages({
  payload: { localMessages: [msg1], incomingMessages: [msg2] },
  config: { maxMessages: 1 },
});
assert(capCase.result?.mergedMessages.length === 1, 'should cap total messages to 1');
assert(capCase.result?.mergedMessages[0].id === 'msg_002', 'should keep the newest message');

// 4. 異常系: 配列以外が渡された場合のエラーガード
const badInputCase = mergeGossipMessages({
  payload: { localMessages: null as never, incomingMessages: [] },
  config: {},
});
assert(badInputCase.ok === false, 'badInputCase.ok should be false');
assert(badInputCase.error?.code === 'INVALID_INPUT', 'should return INVALID_INPUT');

console.log('✅ Verified Asset: p2p_gossip_merge passed all unit tests.');
