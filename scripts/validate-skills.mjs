#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(new URL('..', import.meta.url).pathname);
const skillsRoot = path.join(repoRoot, 'skills');

function parseFrontmatter(text) {
  if (!text.startsWith('---\n')) return { data: null, body: text, error: 'missing YAML frontmatter' };
  const end = text.indexOf('\n---\n', 4);
  if (end < 0) return { data: null, body: text, error: 'unterminated YAML frontmatter' };
  const raw = text.slice(4, end);
  const data = {};
  let currentMap = null;
  for (const line of raw.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (/^\s+/.test(line)) {
      const m = line.match(/^\s+([A-Za-z0-9_-]+):\s*(.*)$/);
      if (m && currentMap) currentMap[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
      continue;
    }
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    const [, key, value] = m;
    if (value === '') {
      data[key] = {};
      currentMap = data[key];
    } else {
      data[key] = value.replace(/^['"]|['"]$/g, '');
      currentMap = null;
    }
  }
  return { data, body: text.slice(end + 5), error: null };
}

function markdownLinks(text) {
  return [...text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((m) => m[1]).filter((href) => !/^(https?:|#|mailto:)/.test(href));
}

export function validateSkills(root = skillsRoot) {
  const errors = [];
  const warnings = [];
  const seen = new Set();
  const dirs = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('.'));

  for (const dir of dirs) {
    const skillDir = path.join(root, dir.name);
    const skillFile = path.join(skillDir, 'SKILL.md');
    if (!fs.existsSync(skillFile)) {
      errors.push(`${dir.name}: missing SKILL.md`);
      continue;
    }
    const text = fs.readFileSync(skillFile, 'utf8');
    const { data, body, error } = parseFrontmatter(text);
    if (error) {
      errors.push(`${dir.name}: ${error}`);
      continue;
    }
    const name = data.name;
    const description = data.description;
    if (!name) errors.push(`${dir.name}: frontmatter name is required`);
    if (name && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) errors.push(`${dir.name}: invalid skill name '${name}'`);
    if (name && name.length > 64) errors.push(`${dir.name}: name exceeds 64 chars`);
    if (name && name !== dir.name) errors.push(`${dir.name}: directory name must match frontmatter name '${name}'`);
    if (seen.has(name)) errors.push(`${dir.name}: duplicate skill name '${name}'`);
    seen.add(name);
    if (!description) errors.push(`${dir.name}: description is required`);
    if (description && description.length > 1024) errors.push(`${dir.name}: description exceeds 1024 chars`);
    const lines = text.split('\n').length;
    if (lines > 500) warnings.push(`${dir.name}: SKILL.md has ${lines} lines; open spec recommends <500`);
    if (body.trim().length < 100) warnings.push(`${dir.name}: SKILL.md body is unusually short`);

    for (const href of markdownLinks(body)) {
      const resolved = path.resolve(skillDir, href);
      if (!resolved.startsWith(skillDir + path.sep)) errors.push(`${dir.name}: link escapes skill directory: ${href}`);
      else if (!fs.existsSync(resolved)) errors.push(`${dir.name}: broken local link: ${href}`);
    }

    const refsDir = path.join(skillDir, 'references');
    if (fs.existsSync(refsDir)) {
      for (const entry of fs.readdirSync(refsDir)) {
        if (!entry.endsWith('.md')) warnings.push(`${dir.name}: non-Markdown reference '${entry}'`);
      }
    }
  }

  return { errors, warnings, skillCount: dirs.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = validateSkills();
  for (const w of result.warnings) console.warn(`WARN ${w}`);
  for (const e of result.errors) console.error(`ERROR ${e}`);
  console.log(`Validated ${result.skillCount} skills: ${result.errors.length} error(s), ${result.warnings.length} warning(s)`);
  if (result.errors.length) process.exitCode = 1;
}
