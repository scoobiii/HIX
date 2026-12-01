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

test('rejects non-object result envelopes before reading fields', () => {
  for (const value of [null, [], 'not-an-object']) {
    const checked = validateVucResult(value);
    assert.equal(checked.valid, false);
    assert.equal(checked.status, 'UNVERIFIED');
    assert.deepEqual(checked.errors, ['result-must-be-an-object']);
  }
});

test('rejects missing or non-VUC engine identity', () => {
  for (const engine of [null, [], { name: 'OTHER', version: '1.0.0' }, { name: 'VUC', version: '  ' }]) {
    const result = validPass();
    result.engine = engine;
    const checked = validateVucResult(result);
    assert.equal(checked.valid, false);
    assert.ok(checked.errors.includes('vuc-engine-identity-required'));
  }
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

test('downgrades FAIL without checks to UNVERIFIED', () => {
  const result = validPass(); result.status = 'FAIL'; result.checks = [];
  const checked = validateVucResult(result);
  assert.equal(checked.valid, false);
  assert.equal(checked.status, 'UNVERIFIED');
  assert.ok(checked.errors.includes('fail-requires-checks'));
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

test('accepts RFC3339 timestamps with an explicit numeric offset', () => {
  const result = validPass(); result.executedAt = '2026-11-30T09:00:00-03:00';
  assert.equal(validateVucResult(result).valid, true);
});

test('rejects non-RFC3339 timestamps that Date.parse would otherwise accept', () => {
  const result = validPass(); result.executedAt = 'November 30, 2026 12:00:00';
  assert.ok(validateVucResult(result).errors.includes('valid-execution-time-required'));
});

test('rejects impossible calendar dates', () => {
  const result = validPass(); result.executedAt = '2026-02-30T12:00:00Z';
  assert.ok(validateVucResult(result).errors.includes('valid-execution-time-required'));
});

test('rejects malformed check entries and optional evidence hashes', () => {
  const result = validPass();
  result.checks = [null];
  const checked = validateVucResult(result);
  assert.ok(checked.errors.includes('check-0-must-be-an-object'));
  assert.ok(checked.errors.includes('pass-requires-all-checks-pass'));
});

test('rejects malformed evidence entries and media types', () => {
  const result = validPass();
  result.evidence = [{ uri: 'artifact://mesh', sha256: hash, mediaType: '  ' }, []];
  const checked = validateVucResult(result);
  assert.ok(checked.errors.includes('evidence-0-invalid-media-type'));
  assert.ok(checked.errors.includes('evidence-1-must-be-an-object'));
});

test('rejects arrays as check and evidence records', () => {
  const result = validPass();
  result.checks = [[]];
  result.evidence = [[]];
  const checked = validateVucResult(result);
  assert.ok(checked.errors.includes('check-0-must-be-an-object'));
  assert.ok(checked.errors.includes('evidence-0-must-be-an-object'));
});

test('rejects malformed optional per-check evidence hashes', () => {
  const result = validPass(); result.checks[0].evidenceSha256 = 'bad';
  assert.ok(validateVucResult(result).errors.includes('check-0-invalid-evidence-sha256'));
});
