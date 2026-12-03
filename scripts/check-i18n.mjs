import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const LOCALES_DIR = path.join(SRC_DIR, 'i18n', 'locales');
const LOCALES = ['en', 'hi', 'mr', 'gu'];

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function flatten(obj, prefix = '') {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flatten(v, next));
    } else {
      out[next] = v;
    }
  }
  return out;
}

function extractUsedKeys() {
  const used = new Set();
  const files = walk(SRC_DIR);

  const staticTRegex = /\bt\(\s*['"`]([a-zA-Z0-9_.-]+)['"`]/g;
  const keyPropRegex =
    /(?:key|labelKey|headingKey|titleKey|subtitleKey|textKey)\s*:\s*['"`]([a-zA-Z0-9_.-]+)['"`]/g;

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    for (const m of src.matchAll(staticTRegex)) {
      if (m[1].includes('.')) used.add(m[1]);
    }
    for (const m of src.matchAll(keyPropRegex)) {
      if (m[1].includes('.')) used.add(m[1]);
    }
  }

  // Known dynamic category / season prefixes used via template strings
  const marketplaceCategories = [
    'All',
    'Seeds',
    'Fertilizers',
    'Crop Protection',
    'Tools',
    'Equipment',
  ];
  for (const cat of marketplaceCategories) {
    used.add(`marketplace.categories.${cat}`);
  }

  for (const season of ['All', 'Rabi', 'Kharif', 'Zaid']) {
    used.add(`advisory.seasons.${season}`);
  }

  return used;
}

function main() {
  const dicts = {};
  const allLocaleKeys = new Set();

  for (const loc of LOCALES) {
    const filePath = path.join(LOCALES_DIR, `${loc}.json`);
    if (!fs.existsSync(filePath)) {
      console.error(`ERROR: Missing locale file ${filePath}`);
      process.exit(1);
    }
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const flat = flatten(parsed);
    dicts[loc] = flat;
    for (const k of Object.keys(flat)) {
      allLocaleKeys.add(k);
    }
  }

  const usedKeys = extractUsedKeys();
  const combinedKeys = new Set([...usedKeys, ...allLocaleKeys]);
  const issues = [];

  for (const key of [...combinedKeys].sort()) {
    for (const loc of LOCALES) {
      const val = dicts[loc][key];
      if (val === undefined) {
        issues.push(`[${loc}] Missing key: "${key}"`);
      } else if (typeof val !== 'string' || val.trim() === '') {
        issues.push(`[${loc}] Empty value for key: "${key}"`);
      } else if (val.trim() === key) {
        issues.push(`[${loc}] Value equals key itself: "${key}"`);
      }
    }
  }

  if (issues.length > 0) {
    console.error(`i18n check failed with ${issues.length} issue(s):`);
    for (const issue of issues) console.error('  -', issue);
    process.exit(1);
  }

  console.log(
    `i18n check passed: 0 missing keys across ${LOCALES.join(', ')} (${usedKeys.size} referenced keys, ${allLocaleKeys.size} total keys).`
  );
}

main();
