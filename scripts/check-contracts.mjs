import { readFile } from 'node:fs/promises';
import { validateVucResult } from '../src/validate-vuc-result.mjs';

const paths = [
  'contracts/llm-provider.schema.json',
  'contracts/harness-execution.schema.json',
  'contracts/vuc-validation.schema.json'
];
for (const path of paths) {
  const parsed = JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), 'utf8'));
  if (parsed.$schema !== 'https://json-schema.org/draft/2020-12/schema') throw new Error(`wrong JSON Schema draft: ${path}`);
  if (!parsed.title || parsed.type !== 'object') throw new Error(`invalid contract root: ${path}`);
}
const invalidPass = validateVucResult({ contractVersion: '1.0.0', status: 'PASS', executed: false });
if (invalidPass.status !== 'UNVERIFIED') throw new Error('fail-closed VUC boundary regression');
process.stdout.write('HIX contracts: PASS (3 schemas parsed; fail-closed VUC invariant checked)\n');
