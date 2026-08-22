#!/usr/bin/env node
const files = process.argv.slice(2);
const matches = new Set();
for (const file of files) {
  const f = file.toLowerCase();
  if (/\.(tsx|jsx|ts|js)$/.test(f) || /package\.json|next\.config|vite\.config/.test(f)) matches.add('react-production-engineering');
  if (/\.(tsx|jsx|css|scss)$/.test(f) || /components\.json|tailwind/.test(f)) matches.add('react-component-engineering');
  if (/test|spec|playwright|vitest|jest|cypress|msw/.test(f)) matches.add('react-quality-engineering');
  if (/gsap|motion|animation|scrolltrigger/.test(f)) matches.add('react-motion-engineering');
}
console.log(JSON.stringify({ files, recommendedSkills: [...matches] }, null, 2));
