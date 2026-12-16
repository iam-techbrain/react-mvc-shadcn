#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const templateRoot = path.resolve(__dirname, '..');

const targetArg = process.argv[2];
if (!targetArg) {
  console.error('Usage: npx create-react-mvc-shadcn <project-directory>');
  process.exit(1);
}

const targetDir = path.resolve(process.cwd(), targetArg);
const projectName = path.basename(targetDir);

if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
  console.error(`Error: Directory "${targetArg}" already exists and is not empty.`);
  process.exit(1);
}

const IGNORED_ENTRIES = new Set([
  'node_modules',
  'dist',
  'dist-ssr',
  '.git',
  'bin',
  '.env',
  'package-lock.json',
]);

function copyTemplate(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    if (IGNORED_ENTRIES.has(entry.name)) {
      continue;
    }

    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyTemplate(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log(`\nScaffolding React MVC Shadcn project in ${targetDir}...`);
copyTemplate(templateRoot, targetDir);

// Create .env from .env.example if present
const envExamplePath = path.join(targetDir, '.env.example');
const envPath = path.join(targetDir, '.env');
if (fs.existsSync(envExamplePath) && !fs.existsSync(envPath)) {
  fs.copyFileSync(envExamplePath, envPath);
}

// Update package.json for the generated app
const pkgPath = path.join(targetDir, 'package.json');
if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkg.name = projectName;
  pkg.private = true;
  delete pkg.bin;
  delete pkg.files;
  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
}

console.log('\nDone! Next steps:\n');
console.log(`  cd ${targetArg}`);
console.log('  npm install');
console.log('  npm run dev\n');
