import test from 'node:test';
import assert from 'node:assert/strict';
import { validateVucResult } from '../src/validate-vuc-result.mjs';

const hash = 'a'.repeat(64);
const validPass = () => ({
  contractVersion: '1.0.0', requestId: 'req-001', gateId: 'geometry.mesh',
  engine: { name: 'VUC', version: '1.0.0' }, status: 'PASS', executed: true,
  executedAt: '2026-11-30T12:00:00.000Z', inputSha256: hash, outputSha256: hash,
  checks: [{ id: 'closed-manifold', status: 'PASS' }],
  evidence: [{ uri: 'artifact://mesh-report.json', sha256: hash, mediaType: 'application/json' }]
});

test('accepts PASS only with executed checks and evidence', () => {
  assert.deepEqual(validateVucResult(validPass()), { valid: true, status: 'PASS', errors: [] });
});

test('downgrades PASS without execution to UNVERIFIED', () => {
  const result = validPass(); result.executed = false;
  const checked = validateVucResult(result);
  assert.equal(checked.valid, false);
  assert.equal(checked.status, 'UNVERIFIED');
  assert.ok(checked.errors.includes('pass-requires-real-execution'));
});

test('rejects PASS with any non-PASS check', () => {
  const result = validPass(); result.checks[0].status = 'UNVERIFIED';
  assert.ok(validateVucResult(result).errors.includes('pass-requires-all-checks-pass'));
});

test('rejects missing or malformed evidence hashes', () => {
  const result = validPass(); result.evidence[0].sha256 = 'not-a-hash';
  assert.ok(validateVucResult(result).errors.includes('evidence-0-invalid-sha256'));
});

test('keeps explicit UNVERIFIED as UNVERIFIED', () => {
  const result = validPass(); result.status = 'UNVERIFIED'; result.executed = false;
  assert.equal(validateVucResult(result).status, 'UNVERIFIED');
});

test('rejects an unknown contract version', () => {
  const result = validPass(); result.contractVersion = '2.0.0';
  assert.ok(validateVucResult(result).errors.includes('unsupported-contract-version'));
});
