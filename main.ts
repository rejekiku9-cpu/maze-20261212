// EMBERWAY - A maze descent with dynamic fog and lantern mechanics
// This entry builds the dossier for submission by packaging game/ and screenshots/
//
// Run with: node main.ts
// For local testing with different output: MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

// Resolve directories: this script's location and the output target
const thisDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Ensure output directory exists before copying
mkdirSync(outputDir, { recursive: true });

// Copy game directory contents to output location
cpSync(join(thisDir, 'game'), join(outputDir, 'game'), { recursive: true });

// Copy screenshots if they exist
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(thisDir, 'screenshots'))) {
  cpSync(join(thisDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Submission caps: limits enforced by the scoring system
// Text: 160 KiB for dossier content; Screenshots: max 4 images, 256 KiB each
// Game tree: max 993 files, 48 MiB, paths under 1000 bytes
const submissionCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Attempt to build dossier, handling any cap violations
try {
  const dossierJson = buildDossier(outputDir, submissionCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossierJson);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  
  // Format refusal report: list all violations found by dossierRefusals
  console.error(formatRefusalReport(outputDir, 'game', submissionCaps, err));
  process.exitCode = 1;
}

// -----------------------------------------------------------------------------
// Helper functions for dossier refusal reporting
// -----------------------------------------------------------------------------

/**
 * Format all dossier refusals for a directory, sorted by cap exceeded
 * Returns array of human-readable reason strings with paths and measurements
 */
function dossierRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const reasons: string[] = [];
  const formatNumber = (v: number): string => v.toLocaleString('en-US');
  const getCapValue = (key: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined => 
    (caps as unknown as Record<string, number | undefined>)[`${root}_${key}`];
  
  // Helper: check if path is a readable directory
  const isDirectory = (path: string): boolean => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };
  
  // Helper: list directory contents, collecting errors
  const listDirectory = (path: string, description: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      reasons.push(`dossier: ${description} cannot be read`);
      return [];
    }
  };

  // Walk the game tree, collecting file metadata and checking caps
  const treeRoot = join(dir, root);
  const maxEntries = getCapValue('max_files') ?? Infinity;
  const maxBytes = getCapValue('max_bytes') ?? Infinity;
  const maxPathLen = getCapValue('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  
  if (!isDirectory(treeRoot)) {
    reasons.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
    return reasons;
  }

  const files: Array<{ path: string; bytes: number }> = [];
  const subdirs: string[] = [];
  const longPaths: string[] = [];
  const parentCounts = new Map<string, number>();
  let totalEntries = 0;
  const traversalStack = [''];

  while (traversalStack.length > 0) {
    const relative = traversalStack.pop()!;
    for (const entry of listDirectory(relative === '' ? treeRoot : join(treeRoot, relative), 
                                      relative === '' ? `${root}/` : `${root}/${relative}/`)) {
      if (!entry.isFile() && !entry.isDirectory()) continue;
      
      const path = relative === '' ? entry.name : `${relative}/${entry.name}`;
      const pathBytes = Buffer.byteLength(path);
      const shownPath = `${root}/${path}`;

      if (pathBytes > maxPathLen) {
        longPaths.push(`dossier cap: ${shownPath} is a path of ${formatNumber(pathBytes)} bytes (max ${formatNumber(maxPathLen)})`);
      }

      totalEntries++;
      const topLevel = path.split('/')[0]!;
      const entryStat = lstatSync(join(treeRoot, path));

      if (entryStat.isDirectory()) {
        subdirs.push(path);
        traversalStack.push(path);
      } else if (entryStat.isFile()) {
        files.push({ path, bytes: entryStat.size });
      } else {
        reasons.push(`dossier: ${shownPath} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
      }

      if (relative !== '') {
        parentCounts.set(topLevel, (parentCounts.get(topLevel) ?? 0) + 1);
      }
    }
  }

  // Add path length violations
  reasons.push(...longPaths.slice(0, 5));
  if (longPaths.length > 5) {
    reasons.push(`dossier cap: ... and ${formatNumber(longPaths.length - 5)} more paths under ${root}/ over ${formatNumber(maxPathLen)} bytes`);
  }

  // Check file count cap
  if (totalEntries > maxEntries) {
    const topParents = [...parentCounts].sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([name, count]) => `${root}/${name}/ (${formatNumber(count)})`);
    reasons.push(`dossier cap: ${root}/ has ${formatNumber(totalEntries)} files and directories (max ${formatNumber(maxEntries)})${topParents.length > 0 ? `; the most in ${topParents.join(', ')}` : ''}`);
  }

  // Check total bytes cap
  const totalSize = files.reduce((sum, f) => sum + f.bytes, 0);
  if (totalSize > maxBytes) {
    const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3)
      .map(f => `${root}/${f.path} (${formatNumber(f.bytes)} bytes)`);
    reasons.push(`dossier cap: ${root}/'s files come to ${formatNumber(totalSize)} bytes (max ${formatNumber(maxBytes)}); the largest: ${largest.join(', ')}`);
  }

  // Validate index.html
  const indexFile = files.find(f => f.path === 'index.html');
  if (subdirs.includes('index.html')) {
    reasons.push(`dossier: ${root}/index.html is a directory, not the page`);
  } else if (indexFile === undefined) {
    reasons.push(`dossier: ${root}/index.html is missing (the page a browser opens, at ${root}/'s root)`);
  } else if (indexFile.bytes > INDEX_HTML_MAX_BYTES) {
    reasons.push(`dossier cap: ${root}/index.html is ${formatNumber(indexFile.bytes)} bytes (max ${formatNumber(INDEX_HTML_MAX_BYTES)})`);
  }

  // Check screenshots directory
  const shotsDir = join(dir, 'screenshots');
  const maxShotCount = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);

  if (!isDirectory(shotsDir)) {
    reasons.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  } else {
    const shotFiles = listDirectory(shotsDir, 'screenshots/')
      .filter(e => e.isFile() && !e.name.startsWith('.'))
      .map(e => e.name)
      .sort();

    if (shotFiles.length === 0) {
      reasons.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    }

    if (shotFiles.length > maxShotCount) {
      reasons.push(`dossier cap: screenshots/ has ${formatNumber(shotFiles.length)} files (max ${formatNumber(maxShotCount)}): ${shotFiles.join(', ')}`);
    }

    // Validate each screenshot's filename format and file format (PNG or JPEG)
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    for (const shotName of shotFiles) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(shotName)) {
        reasons.push(`dossier: screenshots/${shotName}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }

      const shotPath = join(shotsDir, shotName);
      const fileSize = lstatSync(shotPath).size;

      if (fileSize > maxShotBytes) {
        reasons.push(`dossier cap: screenshots/${shotName} is ${formatNumber(fileSize)} bytes (max ${formatNumber(maxShotBytes)})`);
      }

      // Read file header to verify PNG or JPEG format
      const fd = openSync(shotPath, 'r');
      try {
        const header = Buffer.alloc(8);
        readSync(fd, header, 0, 8, 0);

        const isPng = header.equals(pngMagic);
        const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;

        if (!isPng && !isJpeg) {
          reasons.push(`dossier: screenshots/${shotName} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
        }
      } finally {
        closeSync(fd);
      }
    }
  }

  return reasons;
}

/**
 * Format the complete refusal message for stderr output
 * Combines local refusals with buildDossier's own error message
 */
function formatRefusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, buildErr: Error): string {
  let found: string[] = [];
  try {
    found = dossierRefusals(dir, root, caps);
  } catch {
    // If dossierRefusals itself fails, buildDossier's error message still explains the problem
  }

  if (found.length === 0) return `main.ts: no dossier.json written: ${buildErr.message}`;

  const countWord = found.length === 1 ? '1 reason' : `${found.length} reasons`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${countWord}):`,
    ...found.map(line => `  ${line}`),
    `(buildDossier stopped at the first it met: ${buildErr.message})`,
  ].join('\n');
}