/**
 * RHIA Orchestrator Integration Test: router
 * 100% Zero-dependency integration test for the 3-layer architecture.
 * © 2026 mitsuhiro.akashi
 */

import { runWorkflow, WorkflowDefinition } from '../orchestrator/router';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

const sampleWorkflow: WorkflowDefinition = {
  workflowId: 'sample_quality_gate',
  title: 'Sample Quality Gate Rule',
  options: { trace: true },
  steps: [
    {
      stepId: 'step_1_threshold_check',
      moduleId: 'evaluate_threshold',
      config: { operator: '>=', threshold: 70, label: 'Minimum Passing Score' },
    },
  ],
};

// 1. 正常系: Human-IF 定義から Atomic Core まで一気通貫で実行・トレース取得できるか
const validReport = runWorkflow(sampleWorkflow, { value: 85 });
assert(validReport.ok === true, 'validReport.ok should be true');
assert(validReport.error === null, 'validReport.error should be null');
assert(validReport.records.length === 1, 'should execute 1 step');
assert(validReport.records[0].output.ok === true, 'step output should be ok');
assert(validReport.records[0].output.trace?.length === 2, 'trace should be propagated');

// 2. 異常系: ATOMIC_REGISTRY に未登録の moduleId が指定された場合のガード
const unknownModuleWorkflow: WorkflowDefinition = {
  workflowId: 'invalid_module_wf',
  title: 'Unknown Module Test',
  steps: [{ stepId: 'step_x', moduleId: 'non_existent_module', config: {} }],
};
const missingReport = runWorkflow(unknownModuleWorkflow, { value: 85 });
assert(missingReport.ok === false, 'missingReport.ok should be false');
assert(missingReport.error?.code === 'MODULE_NOT_FOUND', 'should return MODULE_NOT_FOUND');
assert(missingReport.error?.stepId === 'step_x', 'should identify failing stepId');

// 3. 異常系: コアモジュール側がエラー（NaN入力など）を返した際の伝播検証
const errorPropagationReport = runWorkflow(sampleWorkflow, { value: Number.NaN });
assert(errorPropagationReport.ok === false, 'errorPropagationReport.ok should be false');
assert(errorPropagationReport.error?.code === 'INVALID_INPUT', 'should propagate INVALID_INPUT');
assert(errorPropagationReport.error?.stepId === 'step_1_threshold_check', 'should record failing step');

console.log('✅ Verified Integration: orchestrator/router passed all tests.');

