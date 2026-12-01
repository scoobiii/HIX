/**
 * HIX boundary validator for VUC results.
 * This validates the evidence envelope; it does not perform VUC proofs or verify signatures.
 */
const SHA256 = /^[a-f0-9]{64}$/;

export function validateVucResult(result) {
  const errors = [];
  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    return { valid: false, status: 'UNVERIFIED', errors: ['result-must-be-an-object'] };
  }
  if (result.contractVersion !== '1.0.0') errors.push('unsupported-contract-version');
  if (typeof result.requestId !== 'string' || !result.requestId.trim()) errors.push('request-id-required');
  if (typeof result.gateId !== 'string' || !result.gateId.trim()) errors.push('gate-id-required');
  if (result.engine?.name !== 'VUC' || typeof result.engine?.version !== 'string' || !result.engine.version) errors.push('vuc-engine-identity-required');
  if (!['PASS', 'FAIL', 'UNVERIFIED'].includes(result.status)) errors.push('invalid-status');
  if (typeof result.executed !== 'boolean') errors.push('executed-flag-required');
  if (typeof result.executedAt !== 'string' || Number.isNaN(Date.parse(result.executedAt))) errors.push('valid-execution-time-required');
  if (!SHA256.test(result.inputSha256 ?? '')) errors.push('invalid-input-sha256');
  if (!SHA256.test(result.outputSha256 ?? '')) errors.push('invalid-output-sha256');
  if (!Array.isArray(result.checks)) errors.push('checks-array-required');
  if (!Array.isArray(result.evidence)) errors.push('evidence-array-required');

  if (Array.isArray(result.checks)) {
    for (const [i, check] of result.checks.entries()) {
      if (!check || typeof check.id !== 'string' || !check.id.trim()) errors.push(`check-${i}-id-required`);
      if (!['PASS', 'FAIL', 'UNVERIFIED'].includes(check?.status)) errors.push(`check-${i}-invalid-status`);
    }
  }
  if (Array.isArray(result.evidence)) {
    for (const [i, item] of result.evidence.entries()) {
      if (!item || typeof item.uri !== 'string' || !item.uri.trim()) errors.push(`evidence-${i}-uri-required`);
      if (!SHA256.test(item?.sha256 ?? '')) errors.push(`evidence-${i}-invalid-sha256`);
    }
  }

  if (result.status === 'PASS') {
    if (result.executed !== true) errors.push('pass-requires-real-execution');
    if (!Array.isArray(result.checks) || result.checks.length === 0) errors.push('pass-requires-checks');
    if (Array.isArray(result.checks) && result.checks.some((c) => c?.status !== 'PASS')) errors.push('pass-requires-all-checks-pass');
    if (!Array.isArray(result.evidence) || result.evidence.length === 0) errors.push('pass-requires-evidence');
  }
  if (result.status === 'FAIL' && result.executed !== true) errors.push('fail-requires-execution');
  const valid = errors.length === 0;
  return { valid, status: valid ? result.status : 'UNVERIFIED', errors };
}
