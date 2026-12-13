/**
 * RHIA Orchestrator Layer: Workflow Router
 * Connects Human-IF workflow declarations to Verified Atomic Core modules.
 * © 2026 mitsuhiro.akashi
 */

import { ATOMIC_REGISTRY, AtomicOutput } from '../atomic-core';

export interface WorkflowStep {
  stepId: string;
  moduleId: string;
  config: Record<string, unknown>;
}

export interface WorkflowDefinition {
  workflowId: string;
  title: string;
  description?: string;
  options?: { trace?: boolean };
  steps: WorkflowStep[];
}

export interface StepExecutionRecord {
  stepId: string;
  moduleId: string;
  output: AtomicOutput<unknown>;
}

export interface WorkflowReport {
  ok: boolean;
  workflowId: string;
  records: StepExecutionRecord[];
  error: { stepId: string; code: string; message: string } | null;
}

export function runWorkflow(
  workflow: WorkflowDefinition,
  initialPayload: Record<string, unknown>
): WorkflowReport {
  const records: StepExecutionRecord[] = [];
  const traceEnabled = Boolean(workflow.options?.trace);

  for (const step of workflow.steps) {
    const coreModule = ATOMIC_REGISTRY[step.moduleId];

    if (!coreModule) {
      return {
        ok: false,
        workflowId: workflow.workflowId,
        records,
        error: {
          stepId: step.stepId,
          code: 'MODULE_NOT_FOUND',
          message: `Atomic module '${step.moduleId}' is not registered in ATOMIC_REGISTRY.`,
        },
      };
    }

    const output = coreModule({
      payload: initialPayload,
      config: step.config,
      options: { trace: traceEnabled },
    });

    records.push({ stepId: step.stepId, moduleId: step.moduleId, output });

    if (!output.ok) {
      return {
        ok: false,
        workflowId: workflow.workflowId,
        records,
        error: {
          stepId: step.stepId,
          code: output.error?.code ?? 'EXECUTION_FAILED',
          message: output.error?.message ?? 'Module execution failed.',
        },
      };
    }
  }

  return { ok: true, workflowId: workflow.workflowId, records, error: null };
}
