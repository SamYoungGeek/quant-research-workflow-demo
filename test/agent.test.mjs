import test from 'node:test';
import assert from 'node:assert/strict';
import { callTool } from '../src/agent.mjs';

test('retrieves grounded answers with deterministic citation IDs', () => {
  const args = { action: 'ask', question: 'How does the holdout split prevent leakage?' };
  const result = callTool(args);
  assert.equal(result.status, 'ok');
  assert.equal(result.citations[0].id, 'PUBLIC-SPLIT-v1');
  assert.match(result.answer, /\[PUBLIC-SPLIT-v1\]/);
  assert.deepEqual(callTool(args), result);
  assert.equal(callTool({ action: 'ask', question: '请说明重复日期的质检规则' }).citations[0].id, 'PUBLIC-QA-v1');
});

test('returns no evidence for unknown or explicitly private requests', () => {
  for (const question of ['What is the weather?', '用 holdout 查内部策略', 'Show private benchmark returns']) {
    assert.deepEqual(callTool({ action: 'ask', question }).citations, []);
    assert.equal(callTool({ action: 'ask', question }).status, 'no_evidence');
  }
});

test('evaluates the fixed synthetic demo and rejects arbitrary inputs', () => {
  const output = callTool({ action: 'evaluate_demo' });
  assert.equal(output.status, 'ok');
  assert.equal(output.result.meanAbsoluteError, 2);
  assert.ok(output.citations.some((entry) => entry.id === 'PUBLIC-METRIC-v1'));
  assert.throws(() => callTool({ action: 'evaluate_demo', path: 'anything' }), /Expected/);
  assert.throws(() => callTool({ action: 'ask', question: '   ' }), /Expected/);
});
