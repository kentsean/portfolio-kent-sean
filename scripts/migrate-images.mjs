import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicImages = path.join(root, 'public', 'images');
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico']);

const SOURCE_DIRS = [
  { from: path.join(root, 'images'), prefix: '' },
  { from: path.join(root, 'portfolio', 'ai-arts', 'images'), prefix: '' },
  { from: path.join(root, 'portfolio', 'growbalization', 'images'), prefix: '' },
  { from: path.join(root, 'portfolio', 'umah-dewata', 'images'), prefix: '' },
];

const SKIP_DIR_NAMES = new Set(['node_modules', 'dist', '.git', 'public']);

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIR_NAMES.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, files);
    else if (IMAGE_EXT.has(path.extname(ent.name).toLowerCase())) files.push(full);
  }
  return files;
}

function relFromImagesDir(absFile, imagesDir) {
  return path.relative(imagesDir, absFile).split(path.sep).join('/');
}

function copyToPublic(relPath, srcFile) {
  const dest = path.join(publicImages, relPath);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest)) {
    const a = fs.readFileSync(srcFile);
    const b = fs.readFileSync(dest);
    if (a.equals(b)) return { relPath, action: 'skip-same' };
    console.warn('Collision (keeping first):', relPath, '<-', srcFile);
    return { relPath, action: 'skip-collision' };
  }
  fs.copyFileSync(srcFile, dest);
  return { relPath, action: 'copied' };
}

// 1. Collect and copy
const copied = [];
for (const { from: imagesDir } of SOURCE_DIRS) {
  if (!fs.existsSync(imagesDir)) continue;
  for (const file of walk(imagesDir)) {
    const rel = relFromImagesDir(file, imagesDir);
    copied.push(copyToPublic(rel, file));
  }
}

// 2. Update source files
const TEXT_EXT = new Set(['.html', '.js', '.jsx', '.css', '.mjs']);
const filesToPatch = walk(root).filter((f) => {
  const rel = path.relative(root, f);
  if (rel.startsWith('public' + path.sep)) return false;
  if (rel.includes('node_modules')) return false;
  if (rel.includes('dist' + path.sep)) return false;
  return TEXT_EXT.has(path.extname(f).toLowerCase());
});

function toProductionPath(match, quote, imagePath) {
  let p = imagePath.replace(/^\.\//, '');
  if (p.startsWith('/images/')) return match;
  if (p.startsWith('images/')) p = '/' + p;
  else return match;
  return `${quote}${p}${quote}`;
}

let patchCount = 0;
for (const file of filesToPatch) {
  let text = fs.readFileSync(file, 'utf8');
  const orig = text;
  text = text.replace(/(["'])(?!\/)(images\/[^"']+)\1/g, (m, q, p) => toProductionPath(m, q, p));
  text = text.replace(/src=(images\/[^\s"'>]+)/g, (m, p) => `src="${toProductionPath(m, '"', p).slice(5, -1)}"`);
  if (text !== orig) {
    fs.writeFileSync(file, text);
    patchCount++;
    console.log('Patched:', path.relative(root, file));
  }
}

// 3. Remove old image dirs (not public)
for (const { from: imagesDir } of SOURCE_DIRS) {
  if (!fs.existsSync(imagesDir)) continue;
  fs.rmSync(imagesDir, { recursive: true, force: true });
  console.log('Removed:', path.relative(root, imagesDir));
}

// 4. Junction images -> public/images for static serve from repo root
const junction = path.join(root, 'images');
if (fs.existsSync(junction)) {
  const stat = fs.lstatSync(junction);
  if (stat.isSymbolicLink() || stat.isDirectory()) {
    try {
      fs.rmSync(junction, { recursive: true, force: true });
    } catch {
      /* junction */
    }
  }
}
try {
  fs.symlinkSync(path.join('public', 'images'), junction, 'junction');
  console.log('Created junction: images -> public/images');
} catch (e) {
  console.warn('Could not create junction (run as admin or copy manually):', e.message);
}

console.log('\nSummary:');
console.log('  public/images files:', walk(publicImages).length);
console.log('  copied operations:', copied.filter((c) => c.action === 'copied').length);
console.log('  patched text files:', patchCount);
