import { readFile } from 'node:fs/promises';
import { validateVucResult } from '../src/validate-vuc-result.mjs';
import { validateMeasurementObservation } from '../src/validate-measurement-observation.mjs';

const paths = [
  'contracts/llm-provider.schema.json',
  'contracts/harness-execution.schema.json',
  'contracts/vuc-validation.schema.json',
  'contracts/measurement-observation.schema.json'
];
for (const path of paths) {
  const parsed = JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), 'utf8'));
  if (parsed.$schema !== 'https://json-schema.org/draft/2020-12/schema') throw new Error(`wrong JSON Schema draft: ${path}`);
  if (!parsed.title || parsed.type !== 'object') throw new Error(`invalid contract root: ${path}`);
}
const invalidPass = validateVucResult({ contractVersion: '1.0.0', status: 'PASS', executed: false });
if (invalidPass.status !== 'UNVERIFIED') throw new Error('fail-closed VUC boundary regression');
const missingMeasurementEvidence = validateMeasurementObservation({
  contractVersion: '1.0.0', status: 'VERIFIED', observationId: 'missing-evidence', value: 10, unit: 'mm'
});
if (missingMeasurementEvidence.valid || missingMeasurementEvidence.status !== 'UNVERIFIED') {
  throw new Error('fail-closed measurement evidence invariant regression');
}
process.stdout.write('HIX contracts: PASS (4 schemas parsed; fail-closed VUC and measurement invariants checked)\n');
