/**
 * RHIA Orchestrator Adapter: Web Audio Ultrasonic Transport
 * Thin browser hardware bridge for acoustic_fsk_codec (zero external deps).
 * © 2026 mitsuhiro.akashi
 */

import { codecAcousticFsk, AcousticCodecConfig } from '../atomic-core/acoustic_fsk_codec';

export interface AcousticTransportConfig extends AcousticCodecConfig {
  toneMs?: number;   // Duration of each tone in ms (default: 50ms)
  guardMs?: number;  // Silence gap between tones to prevent echo overlap (default: 15ms)
  minDb?: number;    // Minimum dB threshold to detect signal (default: -65 dB)
}

export class WebAudioUltrasonicAdapter {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private timerId: number | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** 文字列を超音波トーン配列に変換し、スピーカーから発信する */
  async transmit(text: string, config: AcousticTransportConfig = {}): Promise<boolean> {
    const encoded = codecAcousticFsk({ payload: { mode: 'encode', text }, config });
    if (!encoded.ok || !encoded.result?.frequencies) return false;

    const ctx = this.ensureContext();
    const toneSec = (config.toneMs ?? 50) / 1000;
    const stepSec = toneSec + (config.guardMs ?? 15) / 1000;
    let startTime = ctx.currentTime + 0.05;

    for (const freq of encoded.result.frequencies) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      // クリックノイズ防止用の短いフェードイン・アウト
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.8, startTime + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + toneSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + toneSec);
      startTime += stepSec;
    }

    const totalMs = encoded.result.frequencies.length * stepSec * 1000 + 60;
    await new Promise((resolve) => setTimeout(resolve, totalMs));
    return true;
  }

  /** マイクを起動し、超音波フレームを検出・復調してコールバックへ渡す */
  async startListening(onReceive: (text: string) => void, config: AcousticTransportConfig = {}): Promise<void> {
    const ctx = this.ensureContext();
    // 阻害要因対策: ブラウザの音声加工フィルターをすべて無効化
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });

    const source = ctx.createMediaStreamSource(this.stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);

    const bins = new Float32Array(analyser.frequencyBinCount);
    const binWidth = ctx.sampleRate / analyser.fftSize;
    const fMarker = config.freqMarker ?? 17200;
    const minDb = config.minDb ?? -65;
    const stepMs = (config.toneMs ?? 50) + (config.guardMs ?? 15);
    let captured: number[] = [];

    this.timerId = window.setInterval(() => {
      analyser.getFloatFrequencyData(bins);
      let peakDb = -Infinity;
      let peakFreq = 0;

      // 16.5kHz以上の高周波帯域のみをスキャン
      const startBin = Math.floor(16500 / binWidth);
      for (let i = startBin; i < bins.length; i++) {
        if (bins[i] > peakDb) {
          peakDb = bins[i];
          peakFreq = i * binWidth;
        }
      }

      if (peakDb < minDb) return;
      captured.push(Math.round(peakFreq));

      if (captured.length >= 10 && Math.abs(peakFreq - fMarker) <= (config.toleranceHz ?? 150)) {
        const decoded = codecAcousticFsk({ payload: { mode: 'decode', frequencies: captured }, config });
        if (decoded.ok && decoded.result?.text) {
          onReceive(decoded.result.text);
          captured = [];
        }
      }
      if (captured.length > 256) captured = [];
    }, stepMs);
  }

  stopListening(): void {
    if (this.timerId !== null) clearInterval(this.timerId);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.timerId = null;
    this.stream = null;
  }
}
