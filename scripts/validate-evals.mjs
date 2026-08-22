#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(new URL('..', import.meta.url).pathname);
const casesDir = path.join(repoRoot, 'evals', 'cases');
const skillsDir = path.join(repoRoot, 'skills');

export function validateEvals(root = casesDir) {
  const errors = [];
  const warnings = [];
  const ids = new Set();
  const files = fs.readdirSync(root).filter((f) => f.endsWith('.json'));
  for (const file of files) {
    let value;
    try {
      value = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
    } catch (error) {
      errors.push(`${file}: invalid JSON (${error.message})`);
      continue;
    }
    for (const key of ['id', 'skill', 'prompt', 'reason', 'rubric']) {
      if (value[key] == null) errors.push(`${file}: missing '${key}'`);
    }
    if (ids.has(value.id)) errors.push(`${file}: duplicate id '${value.id}'`);
    ids.add(value.id);
    if (value.skill && !fs.existsSync(path.join(skillsDir, value.skill, 'SKILL.md'))) errors.push(`${file}: unknown skill '${value.skill}'`);
    if (!Array.isArray(value.rubric?.must) || value.rubric.must.length === 0) errors.push(`${file}: rubric.must must be a non-empty array`);
    if (!Array.isArray(value.rubric?.mustNot)) errors.push(`${file}: rubric.mustNot must be an array`);
    if (typeof value.rubric?.passScore !== 'number' || typeof value.rubric?.maxScore !== 'number') errors.push(`${file}: rubric passScore/maxScore must be numbers`);
    if (value.rubric?.passScore > value.rubric?.maxScore) errors.push(`${file}: passScore cannot exceed maxScore`);
    if (!value.category) warnings.push(`${file}: category not set`);
  }
  return { errors, warnings, caseCount: files.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = validateEvals();
  for (const w of result.warnings) console.warn(`WARN ${w}`);
  for (const e of result.errors) console.error(`ERROR ${e}`);
  console.log(`Validated ${result.caseCount} eval cases: ${result.errors.length} error(s), ${result.warnings.length} warning(s)`);
  if (result.errors.length) process.exitCode = 1;
}
