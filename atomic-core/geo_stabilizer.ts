/**
 * RHIA Atomic Core Module: geo_stabilizer
 * Pure, zero-dependency GPS accuracy filter, jump guard, and grid snapper.
 * © 2026 mitsuhiro.akashi
 */

import { AtomicInput, AtomicOutput } from './types';

export interface GeoPoint {
  lat: number;
  lon: number;
  accuracyMeters: number;
  ts: number; // UNIX timestamp in ms
}

export interface GeoStabilizerPayload {
  current: GeoPoint;
  previous?: GeoPoint | null;
}

export interface GeoStabilizerConfig {
  maxAccuracyMeters?: number; // Reject readings noisier than this (default: 15m)
  maxSpeedMps?: number;       // Reject physical teleport jumps above this (default: 5.0 m/s)
  gridStepDeg?: number;       // Quantization step in degrees (default: 0.0001 ~ 11m)
}

export interface GeoStabilizerResult {
  accepted: boolean;
  rejectReason?: 'LOW_ACCURACY' | 'SPEED_JUMP';
  stabilizedLoc: string;
  snappedLat: number;
  snappedLon: number;
}

// 2点間の概算距離(m)を算出（外部ライブラリ不要の平面近似/Haversine軽量版）
function approxDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad * Math.cos(((lat1 + lat2) / 2) * rad);
  return Math.sqrt(dLat * dLat + dLon * dLon) * 6371000;
}

export function stabilizeGeoPoint(
  input: AtomicInput<GeoStabilizerPayload, GeoStabilizerConfig>
): AtomicOutput<GeoStabilizerResult> {
  const { payload, config, options } = input;
  const traceEnabled = Boolean(options?.trace);
  const trace: string[] = [];

  const cur = payload?.current;
  if (
    !cur ||
    !Number.isFinite(cur.lat) ||
    !Number.isFinite(cur.lon) ||
    !Number.isFinite(cur.accuracyMeters) ||
    !Number.isFinite(cur.ts) ||
    cur.lat < -90 || cur.lat > 90 || cur.lon < -180 || cur.lon > 180
  ) {
    return {
      ok: false,
      result: null,
      error: { code: 'INVALID_INPUT', message: 'Valid finite GeoPoint (lat, lon, accuracyMeters, ts) required.' },
    };
  }

  const maxAcc = config?.maxAccuracyMeters ?? 15;
  const maxSpeed = config?.maxSpeedMps ?? 5.0;
  const step = config?.gridStepDeg ?? 0.0001;

  // 1. 誤差半径（accuracy）による足切り
  if (cur.accuracyMeters > maxAcc) {
    if (traceEnabled) trace.push(`Rejected: accuracy ${cur.accuracyMeters}m exceeds limit ${maxAcc}m.`);
    return {
      ok: true,
      result: { accepted: false, rejectReason: 'LOW_ACCURACY', stabilizedLoc: '', snappedLat: cur.lat, snappedLon: cur.lon },
      error: null,
      ...(traceEnabled ? { trace } : {}),
    };
  }

  // 2. 前回座標からの物理速度チェック（GPSワープ除外）
  const prev = payload.previous;
  if (prev && Number.isFinite(prev.lat) && Number.isFinite(prev.lon) && cur.ts > prev.ts) {
    const dist = approxDistanceMeters(prev.lat, prev.lon, cur.lat, cur.lon);
    const dtSec = (cur.ts - prev.ts) / 1000;
    const speedMps = dist / dtSec;
    if (speedMps > maxSpeed) {
      if (traceEnabled) trace.push(`Rejected: speed ${speedMps.toFixed(1)}m/s exceeds limit ${maxSpeed}m/s (dist=${dist.toFixed(1)}m).`);
      return {
        ok: true,
        result: { accepted: false, rejectReason: 'SPEED_JUMP', stabilizedLoc: '', snappedLat: cur.lat, snappedLon: cur.lon },
        error: null,
        ...(traceEnabled ? { trace } : {}),
      };
    }
  }

  // 3. 区画グリッドへの丸め補正（微小ブレ吸収）
  const decimals = Math.max(0, Math.round(-Math.log10(step)));
  const snappedLat = Number((Math.round(cur.lat / step) * step).toFixed(decimals));
  const snappedLon = Number((Math.round(cur.lon / step) * step).toFixed(decimals));
  const stabilizedLoc = `GRID:${snappedLat.toFixed(decimals)},${snappedLon.toFixed(decimals)}`;

  if (traceEnabled) trace.push(`Accepted & snapped to ${stabilizedLoc} (acc=${cur.accuracyMeters}m)`);

  return {
    ok: true,
    result: { accepted: true, stabilizedLoc, snappedLat, snappedLon },
    error: null,
    ...(traceEnabled ? { trace } : {}),
  };
}
