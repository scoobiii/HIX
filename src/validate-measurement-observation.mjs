const SOURCE_TYPES = new Set(['image', 'drawing', 'specification', 'measurement-record', 'other']);
const SHA256_PATTERN = /^[a-f0-9]{64}$/;
const ROOT_FIELDS = new Set([
  'contractVersion', 'status', 'observationId', 'source', 'value', 'unit',
  'method', 'uncertainty', 'scaleCalibration', 'reason'
]);

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isUri(value) {
  if (!hasText(value)) return false;
  try {
    return Boolean(new URL(value));
  } catch {
    return false;
  }
}

function addUnknownFieldErrors(record, allowed, prefix, errors) {
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) errors.push(`${prefix}-unknown-field:${key}`);
  }
}

function validateSource(source, errors) {
  if (!isRecord(source)) {
    errors.push('source-must-be-an-object');
    return;
  }
  addUnknownFieldErrors(source, new Set(['type', 'uri', 'sha256', 'page', 'region']), 'source', errors);
  if (!SOURCE_TYPES.has(source.type)) errors.push('source-invalid-type');
  if (!isUri(source.uri)) errors.push('source-invalid-uri');
  if (typeof source.sha256 !== 'string' || !SHA256_PATTERN.test(source.sha256)) errors.push('source-invalid-sha256');
  if (source.page !== undefined && (!Number.isInteger(source.page) || source.page < 1)) errors.push('source-invalid-page');
  if (source.region !== undefined && !hasText(source.region)) errors.push('source-invalid-region');
}

function validateUncertainty(uncertainty, unit, errors) {
  if (!isRecord(uncertainty)) {
    errors.push('uncertainty-must-be-an-object');
    return;
  }
  addUnknownFieldErrors(uncertainty, new Set(['value', 'unit']), 'uncertainty', errors);
  if (typeof uncertainty.value !== 'number' || !Number.isFinite(uncertainty.value) || uncertainty.value < 0) {
    errors.push('uncertainty-invalid-value');
  }
  if (!hasText(uncertainty.unit)) errors.push('uncertainty-invalid-unit');
  if (hasText(unit) && uncertainty.unit !== unit) errors.push('uncertainty-unit-mismatch');
}

function validateScaleCalibration(calibration, unit, errors) {
  if (!isRecord(calibration)) {
    errors.push('scale-calibration-must-be-an-object');
    return;
  }
  addUnknownFieldErrors(calibration, new Set(['unitsPerPixel', 'unit', 'method', 'reference']), 'scale-calibration', errors);
  if (typeof calibration.unitsPerPixel !== 'number' || !Number.isFinite(calibration.unitsPerPixel) || calibration.unitsPerPixel <= 0) {
    errors.push('scale-calibration-invalid-units-per-pixel');
  }
  if (!hasText(calibration.unit)) errors.push('scale-calibration-invalid-unit');
  if (hasText(unit) && calibration.unit !== unit) errors.push('scale-calibration-unit-mismatch');
  if (!hasText(calibration.method)) errors.push('scale-calibration-invalid-method');
  if (!hasText(calibration.reference)) errors.push('scale-calibration-invalid-reference');
}

/**
 * Validates the declared observation envelope only. It does not resolve the source URI,
 * recompute its digest, extract dimensions, or establish that a measurement is physically true.
 */
export function validateMeasurementObservation(observation) {
  if (!isRecord(observation)) {
    return { valid: false, status: 'UNVERIFIED', errors: ['observation-must-be-an-object'] };
  }

  const errors = [];
  addUnknownFieldErrors(observation, ROOT_FIELDS, 'observation', errors);
  if (observation.contractVersion !== '1.0.0') errors.push('unsupported-contract-version');

  if (observation.status === 'UNVERIFIED') {
    if (!hasText(observation.reason)) errors.push('unverified-reason-required');
    const measurementFields = [
      'observationId', 'source', 'value', 'unit', 'method', 'uncertainty', 'scaleCalibration'
    ];
    if (measurementFields.some((field) => Object.hasOwn(observation, field))) {
      errors.push('unverified-must-not-include-measurement-data');
    }
    return { valid: errors.length === 0, status: 'UNVERIFIED', errors };
  }

  if (observation.status !== 'VERIFIED') errors.push('invalid-observation-status');
  if (!hasText(observation.observationId)) errors.push('observation-id-required');
  if (!Object.hasOwn(observation, 'source')) errors.push('source-required');
  else validateSource(observation.source, errors);
  if (typeof observation.value !== 'number' || !Number.isFinite(observation.value) || observation.value < 0) {
    errors.push('measurement-invalid-value');
  }
  if (!hasText(observation.unit)) errors.push('measurement-invalid-unit');
  if (!hasText(observation.method)) errors.push('measurement-invalid-method');
  if (!Object.hasOwn(observation, 'uncertainty')) errors.push('uncertainty-required');
  else validateUncertainty(observation.uncertainty, observation.unit, errors);

  if (isRecord(observation.source) && observation.source.type === 'image' && !Object.hasOwn(observation, 'scaleCalibration')) {
    errors.push('image-source-requires-scale-calibration');
  }
  if (Object.hasOwn(observation, 'scaleCalibration')) {
    validateScaleCalibration(observation.scaleCalibration, observation.unit, errors);
  }

  return { valid: errors.length === 0, status: errors.length === 0 ? 'VERIFIED' : 'UNVERIFIED', errors };
}
