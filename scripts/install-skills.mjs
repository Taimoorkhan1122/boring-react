#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const skillsRoot = path.join(repoRoot, 'skills');
const CORE = ['react-production-engineering', 'react-component-engineering', 'react-quality-engineering'];
const ALL = [...CORE, 'react-motion-engineering'];

function parseArgs(argv) {
  const args = { target: null, bundle: 'core', force: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--target') args.target = argv[++i];
    else if (argv[i] === '--bundle') args.bundle = argv[++i];
    else if (argv[i] === '--force') args.force = true;
  }
  return args;
}

function copyDir(source, destination) {
  fs.cpSync(source, destination, { recursive: true, errorOnExist: true, force: false });
}

export function installSkills({ target, bundle = 'core', force = false }) {
  if (!target) throw new Error('Missing --target <skills-directory>');
  const selected = bundle === 'all' ? ALL : bundle === 'core' ? CORE : bundle.split(',').map((s) => s.trim()).filter(Boolean);
  for (const skill of selected) {
    if (!ALL.includes(skill)) throw new Error(`Unknown skill '${skill}'`);
  }

  const targetRoot = path.resolve(target);
  fs.mkdirSync(targetRoot, { recursive: true });
  const installed = [];
  for (const skill of selected) {
    const source = path.join(skillsRoot, skill);
    const destination = path.join(targetRoot, skill);
    if (fs.existsSync(destination)) {
      if (!force) throw new Error(`Destination exists: ${destination}. Use --force to replace.`);
      fs.rmSync(destination, { recursive: true, force: true });
    }
    copyDir(source, destination);
    installed.push(destination);
  }
  return installed;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const args = parseArgs(process.argv.slice(2));
    const installed = installSkills(args);
    for (const item of installed) console.log(`installed ${item}`);
  } catch (error) {
    console.error(`install-skills: ${error.message}`);
    process.exitCode = 1;
  }
}
