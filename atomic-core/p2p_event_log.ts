/**
 * RHIA Atomic Core Module: p2p_event_log
 * Pure, zero-dependency distributed event log creator, signer, and wire codec.
 * © 2026 mitsuhiro.akashi
 */

import { AtomicInput, AtomicOutput } from './types';

export interface EventLogEntry {
  id: string;
  origin: string;
  code: string;
  ts: number;
  loc: string;
  hops: number;
  sig: string;
}

export interface EventLogPayload {
  mode: 'create' | 'serialize' | 'parse';
  origin?: string;
  code?: string;
  ts?: number;
  loc?: string;
  entry?: EventLogEntry;
  wireText?: string;
}

export interface EventLogResult {
  entry?: EventLogEntry;
  wireText?: string;
}

// 外部ライブラリ不要の決定論的32bit軽量ハッシュ (FNV-1a)
function computeSig(origin: string, code: string, ts: number, loc: string): string {
  const raw = `${origin}|${code}|${ts}|${loc}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function handleEventLog(
  input: AtomicInput<EventLogPayload, Record<string, unknown>>
): AtomicOutput<EventLogResult> {
  const { payload, options } = input;
  const traceEnabled = Boolean(options?.trace);
  const trace: string[] = [];

  if (payload?.mode === 'create') {
    const { origin, code, ts, loc = '' } = payload;
    if (!origin || !code || typeof ts !== 'number' || !Number.isFinite(ts)) {
      return { ok: false, result: null, error: { code: 'INVALID_INPUT', message: 'origin, code, and finite ts required.' } };
    }
    if (origin.includes('|') || code.includes('|') || loc.includes('|')) {
      return { ok: false, result: null, error: { code: 'INVALID_CHAR', message: 'Pipe character "|" is reserved.' } };
    }
    const sig = computeSig(origin, code, ts, loc);
    const id = `L-${ts}-${origin}-${sig.slice(0, 4)}`;
    const entry: EventLogEntry = { id, origin, code, ts, loc, hops: 0, sig };

    if (traceEnabled) trace.push(`Created signed log [${id}] at loc="${loc}"`);
    return { ok: true, result: { entry }, error: null, ...(traceEnabled ? { trace } : {}) };
  }

  if (payload?.mode === 'serialize') {
    const e = payload.entry;
    if (!e || !e.origin || !e.code || typeof e.ts !== 'number' || typeof e.hops !== 'number' || !e.sig) {
      return { ok: false, result: null, error: { code: 'INVALID_INPUT', message: 'Valid EventLogEntry required.' } };
    }
    const wireText = `${e.origin}|${e.code}|${e.ts}|${e.loc ?? ''}|${e.hops}|${e.sig}`;
    if (traceEnabled) trace.push(`Serialized log [${e.id}] to ${wireText.length} bytes.`);
    return { ok: true, result: { wireText }, error: null, ...(traceEnabled ? { trace } : {}) };
  }

  if (payload?.mode === 'parse') {
    if (typeof payload.wireText !== 'string') {
      return { ok: false, result: null, error: { code: 'INVALID_INPUT', message: 'wireText string required.' } };
    }
    const parts = payload.wireText.split('|');
    if (parts.length !== 6) {
      return { ok: false, result: null, error: { code: 'MALFORMED_WIRE', message: 'Expected 6 pipe-delimited fields.' } };
    }
    const [origin, code, tsStr, loc, hopsStr, sig] = parts;
    const ts = Number(tsStr);
    const hops = Number(hopsStr);
    if (!origin || !code || !Number.isFinite(ts) || !Number.isInteger(hops) || hops < 0) {
      return { ok: false, result: null, error: { code: 'MALFORMED_WIRE', message: 'Invalid field values in wireText.' } };
    }
    const expectedSig = computeSig(origin, code, ts, loc);
    if (sig !== expectedSig) {
      return { ok: false, result: null, error: { code: 'TAMPER_DETECTED', message: 'Signature mismatch: corrupted or tampered log.' } };
    }
    const id = `L-${ts}-${origin}-${sig.slice(0, 4)}`;
    const entry: EventLogEntry = { id, origin, code, ts, loc, hops, sig };

    if (traceEnabled) trace.push(`Verified & parsed log [${id}] (hops: ${hops})`);
    return { ok: true, result: { entry }, error: null, ...(traceEnabled ? { trace } : {}) };
  }

  return { ok: false, result: null, error: { code: 'INVALID_MODE', message: 'mode must be create, serialize, or parse.' } };
}
