/**
 * RHIA Atomic Core Module: p2p_gossip_merge
 * Pure, zero-dependency N:N gossip synchronization engine for offline P2P.
 * © 2026 mitsuhiro.akashi
 */

import { AtomicInput, AtomicOutput } from './types';

export interface GossipMessage {
  id: string;
  senderId: string;
  timestampMs: number;
  content: string;
  hops: number;
}

export interface GossipMergePayload {
  localMessages: GossipMessage[];
  incomingMessages: GossipMessage[];
}

export interface GossipMergeConfig {
  maxMessages?: number;
  maxHops?: number;
}

export interface GossipMergeResult {
  mergedMessages: GossipMessage[];
  addedCount: number;
}

export function mergeGossipMessages(
  input: AtomicInput<GossipMergePayload, GossipMergeConfig>
): AtomicOutput<GossipMergeResult> {
  const { payload, config, options } = input;
  const traceEnabled = Boolean(options?.trace);
  const trace: string[] = [];

  if (!Array.isArray(payload?.localMessages) || !Array.isArray(payload?.incomingMessages)) {
    return {
      ok: false,
      result: null,
      error: { code: 'INVALID_INPUT', message: 'localMessages and incomingMessages must be arrays.' },
    };
  }

  const maxMessages = config?.maxMessages ?? 100;
  const maxHops = config?.maxHops ?? 20;
  const messageMap = new Map<string, GossipMessage>();

  for (const msg of payload.localMessages) {
    if (msg && typeof msg.id === 'string') {
      messageMap.set(msg.id, msg);
    }
  }

  let addedCount = 0;

  for (const incoming of payload.incomingMessages) {
    if (!incoming || typeof incoming.id !== 'string') continue;
    if (incoming.hops >= maxHops) {
      if (traceEnabled) trace.push(`Dropped [${incoming.id}]: exceeded maxHops (${maxHops})`);
      continue;
    }

    if (!messageMap.has(incoming.id)) {
      messageMap.set(incoming.id, { ...incoming, hops: incoming.hops + 1 });
      addedCount++;
      if (traceEnabled) trace.push(`Merged new message [${incoming.id}] (hops: ${incoming.hops + 1})`);
    }
  }

  const mergedMessages = Array.from(messageMap.values())
    .sort((a, b) => b.timestampMs - a.timestampMs)
    .slice(0, maxMessages);

  if (traceEnabled) {
    trace.push(`Sync complete: added ${addedCount} new messages (total: ${mergedMessages.length})`);
  }

  return {
    ok: true,
    result: { mergedMessages, addedCount },
    error: null,
    ...(traceEnabled ? { trace } : {}),
  };
}
