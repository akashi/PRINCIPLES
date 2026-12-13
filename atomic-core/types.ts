/**
 * RHIA Atomic Core Standard v1.0 - Universal Connector Types
 * © 2026 mitsuhiro.akashi
 */

export interface AtomicOptions {
  trace?: boolean;
}

export interface AtomicInput<TPayload, TConfig = Record<string, unknown>> {
  payload: TPayload;
  config: TConfig;
  options?: AtomicOptions;
}

export interface AtomicError {
  code: string;
  message: string;
}

export interface AtomicOutput<TResult> {
  ok: boolean;
  result: TResult | null;
  error: AtomicError | null;
  trace?: string[];
}

export type AtomicModule<TPayload, TConfig, TResult> = (
  input: AtomicInput<TPayload, TConfig>
) => AtomicOutput<TResult>;
