#!/usr/bin/env node
import path from 'node:path';
import { detectPackageManager, readJson } from './lib/project-info.mjs';

const root = path.resolve(process.argv[2] ?? process.cwd());
const pkg = readJson(path.join(root, 'package.json')) ?? {};
console.log(detectPackageManager(root, pkg));
