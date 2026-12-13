/**
 * RHIA Atomic Core Module: acoustic_fsk_codec
 * Pure, zero-dependency ultrasonic FSK frequency encoder/decoder.
 * © 2026 mitsuhiro.akashi
 */

import { AtomicInput, AtomicOutput } from './types';

export interface AcousticCodecPayload {
  mode: 'encode' | 'decode';
  text?: string;
  frequencies?: number[];
}

export interface AcousticCodecConfig {
  freqZero?: number;     // Bit '0' frequency (default: 18000 Hz)
  freqOne?: number;      // Bit '1' frequency (default: 19000 Hz)
  freqMarker?: number;   // Start/End frame marker (default: 17200 Hz)
  toleranceHz?: number;  // Frequency matching tolerance (default: 150 Hz)
}

export interface AcousticCodecResult {
  frequencies?: number[];
  text?: string;
}

export function codecAcousticFsk(
  input: AtomicInput<AcousticCodecPayload, AcousticCodecConfig>
): AtomicOutput<AcousticCodecResult> {
  const { payload, config, options } = input;
  const traceEnabled = Boolean(options?.trace);
  const trace: string[] = [];

  const f0 = config?.freqZero ?? 18000;
  const f1 = config?.freqOne ?? 19000;
  const fMarker = config?.freqMarker ?? 17200;
  const tol = config?.toleranceHz ?? 150;

  if (payload?.mode === 'encode') {
    if (typeof payload.text !== 'string' || payload.text.length === 0) {
      return { ok: false, result: null, error: { code: 'INVALID_INPUT', message: 'text must be a non-empty string.' } };
    }
    const frequencies: number[] = [fMarker];
    for (let i = 0; i < payload.text.length; i++) {
      const code = payload.text.charCodeAt(i);
      if (code > 127) {
        return { ok: false, result: null, error: { code: 'UNSUPPORTED_CHAR', message: 'Only ASCII characters (0-127) are supported.' } };
      }
      const bits = code.toString(2).padStart(8, '0');
      for (const bit of bits) {
        frequencies.push(bit === '1' ? f1 : f0);
      }
    }
    frequencies.push(fMarker);

    if (traceEnabled) trace.push(`Encoded "${payload.text}" into ${frequencies.length} ultrasonic tones.`);
    return { ok: true, result: { frequencies }, error: null, ...(traceEnabled ? { trace } : {}) };
  }

  if (payload?.mode === 'decode') {
    if (!Array.isArray(payload.frequencies) || payload.frequencies.length < 10) {
      return { ok: false, result: null, error: { code: 'INVALID_INPUT', message: 'frequencies array is too short.' } };
    }
    const near = (val: number, target: number) => Math.abs(val - target) <= tol;
    const startIdx = payload.frequencies.findIndex((f) => near(f, fMarker));
    if (startIdx === -1) {
      return { ok: false, result: null, error: { code: 'FRAME_NOT_FOUND', message: 'Start marker frequency not detected.' } };
    }

    let bitBuffer = '';
    let decoded = '';
    for (let i = startIdx + 1; i < payload.frequencies.length; i++) {
      const f = payload.frequencies[i];
      if (near(f, fMarker)) break;
      if (near(f, f1)) bitBuffer += '1';
      else if (near(f, f0)) bitBuffer += '0';
      else return { ok: false, result: null, error: { code: 'NOISE_CORRUPTION', message: `Unrecognized frequency: ${f}Hz` } };

      if (bitBuffer.length === 8) {
        decoded += String.fromCharCode(parseInt(bitBuffer, 2));
        bitBuffer = '';
      }
    }

    if (bitBuffer.length !== 0 || decoded.length === 0) {
      return { ok: false, result: null, error: { code: 'INCOMPLETE_FRAME', message: 'Corrupted or incomplete byte frame.' } };
    }

    if (traceEnabled) trace.push(`Decoded ${decoded.length} chars from ultrasonic spectrum.`);
    return { ok: true, result: { text: decoded }, error: null, ...(traceEnabled ? { trace } : {}) };
  }

  return { ok: false, result: null, error: { code: 'INVALID_MODE', message: 'mode must be "encode" or "decode".' } };
}
