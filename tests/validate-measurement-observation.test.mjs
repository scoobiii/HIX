import test from 'node:test';
import assert from 'node:assert/strict';
import { validateMeasurementObservation } from '../src/validate-measurement-observation.mjs';

const hash = 'b'.repeat(64);
const validObservation = () => ({
  contractVersion: '1.0.0',
  status: 'VERIFIED',
  observationId: 'measurement-001',
  source: {
    type: 'measurement-record',
    uri: 'https://example.test/evidence/measurement-001.json',
    sha256: hash,
    page: 2,
    region: 'Table 1, row 4'
  },
  value: 12.5,
  unit: 'mm',
  method: 'Value transcribed from cited measurement record',
  uncertainty: { value: 0.1, unit: 'mm' }
});

test('accepts a dimensional observation with source URI, digest, location, method and uncertainty', () => {
  assert.deepEqual(validateMeasurementObservation(validObservation()), {
    valid: true,
    status: 'VERIFIED',
    errors: []
  });
});

test('accepts a deliberate UNVERIFIED record without asserting a dimension', () => {
  assert.deepEqual(validateMeasurementObservation({
    contractVersion: '1.0.0',
    status: 'UNVERIFIED',
    reason: 'No traceable measurement source was supplied'
  }), { valid: true, status: 'UNVERIFIED', errors: [] });
});

test('fails closed when a purported VERIFIED observation lacks its source evidence', () => {
  const observation = validObservation();
  delete observation.source;
  const checked = validateMeasurementObservation(observation);
  assert.equal(checked.valid, false);
  assert.equal(checked.status, 'UNVERIFIED');
  assert.ok(checked.errors.includes('source-required'));
});

test('rejects malformed source URI and digest', () => {
  const observation = validObservation();
  observation.source.uri = 'not a URI';
  observation.source.sha256 = 'not-a-hash';
  const checked = validateMeasurementObservation(observation);
  assert.ok(checked.errors.includes('source-invalid-uri'));
  assert.ok(checked.errors.includes('source-invalid-sha256'));
});

test('rejects invalid page and empty region metadata', () => {
  const observation = validObservation();
  observation.source.page = 0;
  observation.source.region = '   ';
  const checked = validateMeasurementObservation(observation);
  assert.ok(checked.errors.includes('source-invalid-page'));
  assert.ok(checked.errors.includes('source-invalid-region'));
});

test('rejects missing method, uncertainty and inconsistent uncertainty units', () => {
  const missing = validObservation();
  delete missing.method;
  delete missing.uncertainty;
  const missingResult = validateMeasurementObservation(missing);
  assert.ok(missingResult.errors.includes('measurement-invalid-method'));
  assert.ok(missingResult.errors.includes('uncertainty-required'));

  const mismatched = validObservation();
  mismatched.uncertainty.unit = 'cm';
  assert.ok(validateMeasurementObservation(mismatched).errors.includes('uncertainty-unit-mismatch'));
});

test('requires positive scale calibration data for image sources', () => {
  const observation = validObservation();
  observation.source.type = 'image';
  const missing = validateMeasurementObservation(observation);
  assert.ok(missing.errors.includes('image-source-requires-scale-calibration'));

  observation.scaleCalibration = {
    unitsPerPixel: 0.02,
    unit: 'mm',
    method: 'Calibrated using scale bar',
    reference: '10 mm scale bar spanning 500 pixels'
  };
  assert.deepEqual(validateMeasurementObservation(observation), { valid: true, status: 'VERIFIED', errors: [] });
});

test('rejects invalid calibration scale or units inconsistent with the observation', () => {
  const observation = validObservation();
  observation.source.type = 'image';
  observation.scaleCalibration = {
    unitsPerPixel: 0,
    unit: 'cm',
    method: 'Scale-bar calibration',
    reference: 'Scale bar in the source image'
  };
  const checked = validateMeasurementObservation(observation);
  assert.ok(checked.errors.includes('scale-calibration-invalid-units-per-pixel'));
  assert.ok(checked.errors.includes('scale-calibration-unit-mismatch'));
});

test('rejects a dimension attached to an UNVERIFIED observation', () => {
  const checked = validateMeasurementObservation({
    contractVersion: '1.0.0',
    status: 'UNVERIFIED',
    reason: 'Missing evidence',
    value: 12.5,
    unit: 'mm'
  });
  assert.equal(checked.valid, false);
  assert.equal(checked.status, 'UNVERIFIED');
  assert.ok(checked.errors.includes('unverified-must-not-include-measurement-data'));
});

test('rejects unknown fields, invalid statuses and non-object inputs', () => {
  const extra = validObservation();
  extra.inferredDimension = 99;
  assert.ok(validateMeasurementObservation(extra).errors.includes('observation-unknown-field:inferredDimension'));
  assert.equal(validateMeasurementObservation({ contractVersion: '1.0.0', status: 'PASS' }).status, 'UNVERIFIED');
  assert.deepEqual(validateMeasurementObservation(null), {
    valid: false,
    status: 'UNVERIFIED',
    errors: ['observation-must-be-an-object']
  });
});
