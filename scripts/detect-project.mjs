#!/usr/bin/env node
import { detectProject } from './lib/project-info.mjs';

export async function main(args = process.argv.slice(2)) {
  const target = args[0] ?? process.cwd();
  const info = detectProject(target);
  process.stdout.write(`${JSON.stringify(info, null, 2)}\n`);
  if (!info.validNodeProject) process.exitCode = 2;
  return info;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await main();
}
