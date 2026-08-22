#!/usr/bin/env node
import { detectProject } from './lib/project-info.mjs';

const info = detectProject(process.argv[2] ?? process.cwd());
console.log(JSON.stringify(info.testing, null, 2));
