#!/usr/bin/env node
import { detectProject } from './project-info.mjs';

const target = process.argv[2] ?? process.cwd();
const info = detectProject(target);
process.stdout.write(`${JSON.stringify(info, null, 2)}\n`);
if (!info.validNodeProject) process.exitCode = 2;
