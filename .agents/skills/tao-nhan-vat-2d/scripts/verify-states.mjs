#!/usr/bin/env node
/**
 * Kim Dung 2D Character Animation States Verifier (Remotion 4.x)
 *
 * Usage:
 *   node verify-states.mjs --project video-remotion [--composition CharacterStatesShowcase] [--frames 322,391,548,627] [--render-mp4]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const REQUIRED_EXPRESSIONS = [
  'neutral',
  'happy',
  'sad',
  'angry',
  'surprised',
  'fearful',
];

const REQUIRED_ACTIONS = [
  'idle',
  'talk',
  'walk',
  'walk_hop',
  'nod',
  'shake_head',
  'shiver',
  'startle',
  'enter',
  'exit',
  'prop_swing',
  'point',
  'wave',
  'hold',
  'hit_recoil',
];

function parseArgs(argv) {
  const out = {
    project: path.resolve(process.cwd(), 'video-remotion'),
    composition: null,
    frames: [],
    renderMp4: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--project' && argv[i + 1]) out.project = path.resolve(process.cwd(), argv[++i]);
    else if (a === '--composition' && argv[i + 1]) out.composition = argv[++i];
    else if (a === '--frames' && argv[i + 1]) {
      out.frames = argv[++i]
        .split(',')
        .map((x) => Number(x.trim()))
        .filter((n) => Number.isInteger(n) && n >= 0);
    } else if (a === '--render-mp4') {
      out.renderMp4 = true;
    }
  }
  return out;
}

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  process.exit(1);
}

function main() {
  const args = parseArgs(process.argv);
  if (!fs.existsSync(args.project)) {
    fail(`Remotion project directory not found: ${args.project}`);
  }

  const animFile = path.join(args.project, 'src', 'config', 'characterAnimations.ts');
  const rigFile = path.join(args.project, 'src', 'components', 'CharacterRig.tsx');

  if (!fs.existsSync(animFile)) fail(`Missing config file: ${animFile}`);
  if (!fs.existsSync(rigFile)) fail(`Missing component file: ${rigFile}`);

  const animSrc = fs.readFileSync(animFile, 'utf8');
  const rigSrc = fs.readFileSync(rigFile, 'utf8');

  // 1. Verify all 6 required expressions and 15 baseline actions exist
  for (const expr of REQUIRED_EXPRESSIONS) {
    if (!new RegExp(`\\b${expr}\\s*:`).test(animSrc)) {
      fail(`Missing ExpressionState spec "${expr}" in characterAnimations.ts`);
    }
  }
  for (const act of REQUIRED_ACTIONS) {
    if (!new RegExp(`\\b${act}\\s*:`).test(animSrc)) {
      fail(`Missing ActionState spec "${act}" in characterAnimations.ts`);
    }
  }

  // 2. Verify Hard Constraints in CharacterRig.tsx
  if (/\bMath\.random\s*\(/.test(rigSrc) || /\bDate\.now\s*\(/.test(rigSrc)) {
    fail('Non-deterministic Math.random() or Date.now() found in CharacterRig.tsx');
  }
  if (!rigSrc.includes('neckSquashDropY')) {
    fail('Missing neckSquashDropY neck-lock compensation in CharacterRig.tsx');
  }
  if (!rigSrc.includes('toOrigin(pivots.headBase)')) {
    fail('Missing unified headBase pivot lock in CharacterRig.tsx');
  }

  // 3. Run TypeScript typecheck
  try {
    execSync('npm run typecheck', { cwd: args.project, stdio: 'inherit' });
  } catch {
    fail('TypeScript typecheck failed in Remotion project');
  }

  // 4. Optional: Render peak-frame QC stills
  const renderedStills = [];
  if (args.composition && args.frames.length > 0) {
    const outDir = path.join(args.project, 'out');
    fs.mkdirSync(outDir, { recursive: true });
    for (const f of args.frames) {
      const stillRel = path.join('out', `qc-${args.composition.toLowerCase()}-f${f}.png`);
      execSync(
        `npx remotion still src/index.ts ${args.composition} ${stillRel} --frame=${f}`,
        { cwd: args.project, stdio: 'inherit' }
      );
      renderedStills.push(path.join(args.project, stillRel));
    }
  }

  // 5. Optional: Render MP4 preview
  let mp4Path = null;
  if (args.composition && args.renderMp4) {
    const mp4Rel = path.join('out', `${args.composition.toLowerCase()}.mp4`);
    execSync(
      `npx remotion render src/index.ts ${args.composition} ${mp4Rel} --codec=h264 --crf=18`,
      { cwd: args.project, stdio: 'inherit' }
    );
    mp4Path = path.join(args.project, mp4Rel);
  }

  console.log(
    `PASS: Verified ${REQUIRED_EXPRESSIONS.length} expressions + ${REQUIRED_ACTIONS.length} action states + hard constraints (deterministic, unified head-hair lock, neckSquashDropY)`
  );
  if (renderedStills.length > 0) {
    console.log('QC Stills:');
    for (const s of renderedStills) console.log(`  - ${s}`);
  }
  if (mp4Path) {
    console.log(`MP4 Video: ${mp4Path}`);
  }
}

main();
