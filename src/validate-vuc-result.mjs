/**
 * HIX boundary validator for VUC results.
 * This validates the evidence envelope; it does not perform VUC proofs or verify signatures.
 */
const SHA256 = /^[a-f0-9]{64}$/;
const RFC3339 =
  /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d):([0-5]\d)(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

function isValidDateTime(value) {
  if (typeof value !== 'string') return false;
  const match = RFC3339.exec(value);
  if (!match || !Number.isFinite(Date.parse(value))) return false;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (month < 1 || month > 12 || day < 1) return false;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day <= daysInMonth;
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validateVucResult(result) {
  const errors = [];
  if (!isRecord(result)) {
    return { valid: false, status: 'UNVERIFIED', errors: ['result-must-be-an-object'] };
  }
  if (result.contractVersion !== '1.0.0') errors.push('unsupported-contract-version');
  if (typeof result.requestId !== 'string' || !result.requestId.trim()) errors.push('request-id-required');
  if (typeof result.gateId !== 'string' || !result.gateId.trim()) errors.push('gate-id-required');
  if (!isRecord(result.engine) || result.engine.name !== 'VUC' || typeof result.engine.version !== 'string' || !result.engine.version.trim()) {
    errors.push('vuc-engine-identity-required');
  }
  if (!['PASS', 'FAIL', 'UNVERIFIED'].includes(result.status)) errors.push('invalid-status');
  if (typeof result.executed !== 'boolean') errors.push('executed-flag-required');
  if (!isValidDateTime(result.executedAt)) errors.push('valid-execution-time-required');
  if (!SHA256.test(result.inputSha256 ?? '')) errors.push('invalid-input-sha256');
  if (!SHA256.test(result.outputSha256 ?? '')) errors.push('invalid-output-sha256');
  if (!Array.isArray(result.checks)) errors.push('checks-array-required');
  if (!Array.isArray(result.evidence)) errors.push('evidence-array-required');

  if (Array.isArray(result.checks)) {
    for (const [i, check] of result.checks.entries()) {
      if (!isRecord(check)) {
        errors.push('check-' + i + '-must-be-an-object');
        continue;
      }
      if (typeof check.id !== 'string' || !check.id.trim()) errors.push('check-' + i + '-id-required');
      if (!['PASS', 'FAIL', 'UNVERIFIED'].includes(check.status)) errors.push('check-' + i + '-invalid-status');
      if (check.evidenceSha256 !== undefined && !SHA256.test(check.evidenceSha256)) {
        errors.push('check-' + i + '-invalid-evidence-sha256');
      }
    }
  }
  if (Array.isArray(result.evidence)) {
    for (const [i, item] of result.evidence.entries()) {
      if (!isRecord(item)) {
        errors.push('evidence-' + i + '-must-be-an-object');
        continue;
      }
      if (typeof item.uri !== 'string' || !item.uri.trim()) errors.push('evidence-' + i + '-uri-required');
      if (!SHA256.test(item.sha256 ?? '')) errors.push('evidence-' + i + '-invalid-sha256');
      if (item.mediaType !== undefined && (typeof item.mediaType !== 'string' || !item.mediaType.trim())) {
        errors.push('evidence-' + i + '-invalid-media-type');
      }
    }
  }

  if (result.status === 'PASS') {
    if (result.executed !== true) errors.push('pass-requires-real-execution');
    if (!Array.isArray(result.checks) || result.checks.length === 0) errors.push('pass-requires-checks');
    if (Array.isArray(result.checks) && result.checks.some((c) => !isRecord(c) || c.status !== 'PASS')) {
      errors.push('pass-requires-all-checks-pass');
    }
    if (!Array.isArray(result.evidence) || result.evidence.length === 0) errors.push('pass-requires-evidence');
  }
  if (result.status === 'FAIL') {
    if (result.executed !== true) errors.push('fail-requires-execution');
    if (!Array.isArray(result.checks) || result.checks.length === 0) errors.push('fail-requires-checks');
  }
  const valid = errors.length === 0;
  return { valid, status: valid ? result.status : 'UNVERIFIED', errors };
}
