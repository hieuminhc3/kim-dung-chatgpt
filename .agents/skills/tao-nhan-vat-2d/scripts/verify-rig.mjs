#!/usr/bin/env node
/**
 * Kim Dung 2D Character Rig Verifier & QC Sheet Builder (replacement for verify-rig.ps1)
 *
 * Usage:
 *   node verify-rig.mjs --dir <nhan-vat/slug>
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function loadDeps() {
  try {
    return {
      sharp: require('sharp'),
      Resvg: require('@resvg/resvg-js').Resvg,
    };
  } catch (_) {
    console.log('Installing sharp & @resvg/resvg-js in skill scripts directory...');
    execSync('npm install --no-audit --no-fund', { cwd: __dirname, stdio: 'inherit' });
    return {
      sharp: require('sharp'),
      Resvg: require('@resvg/resvg-js').Resvg,
    };
  }
}

const { sharp, Resvg } = loadDeps();

function parseArgs(argv) {
  const out = { dir: null };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--dir' && argv[i + 1]) out.dir = path.resolve(process.cwd(), argv[++i]);
  }
  if (!out.dir || !fs.existsSync(out.dir)) {
    console.error('Usage: node verify-rig.mjs --dir <nhan-vat/slug>');
    process.exit(1);
  }
  return out;
}

function escapeXml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function collectLayerPngs(dir) {
  const results = [];
  function walk(curr) {
    for (const entry of fs.readdirSync(curr, { withFileTypes: true })) {
      const full = path.join(curr, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'presets') continue;
        walk(full);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.png')) {
        if (entry.name.startsWith('bang-tong-hop')) continue;
        results.push(full);
      }
    }
  }
  walk(dir);
  return results.sort();
}

async function main() {
  const args = parseArgs(process.argv);
  const dir = args.dir;
  const slug = path.basename(dir);

  // 1. Verify all 7 required directories
  const requiredDirs = [
    'base',
    path.join('expressions', 'brows'),
    path.join('expressions', 'eyes'),
    path.join('expressions', 'mouths'),
    path.join('expressions', 'presets'),
    'fx_face',
    'hands',
  ];
  for (const d of requiredDirs) {
    const p = path.join(dir, d);
    if (!fs.existsSync(p) || !fs.statSync(p).isDirectory()) {
      console.error(`MISSING DIRECTORY: ${d}`);
      process.exit(1);
    }
  }

  // 2. Verify the files emitted for every rig by render-character.js.
  const states = ['neutral', 'happy', 'sad', 'angry', 'surprised', 'fearful'];
  const presetNames = [
    '01_binh_thuong.png',
    '02_vui.png',
    '03_buon.png',
    '04_gian.png',
    '05_ngac_nhien.png',
    '06_so_hai.png',
    '07_thao_tac_dao_cu.png',
    '08_chan_dung_tron.png',
  ];
  const presets = presetNames.map((name) => path.join(dir, 'expressions', 'presets', name));
  const requiredLayers = [
    'base/00_ground_shadow.png',
    'base/01_hair_back.png',
    'base/02_torso_armless.png',
    'base/03_head_base.png',
    'base/05_blush_3pt.png',
    'base/06_hair_front_hat.png',
    'fx_face/04_gloom_shadow.png',
    'fx_face/fx_sweat.png',
    'fx_face/fx_vein.png',
    'hands/hand_front_grip.png',
    'hands/hand_front_point.png',
    'hands/hand_front_palm.png',
    'hands/hand_front_hold.png',
    'expressions/eyes/eye_blink.png',
    'expressions/mouths/mouth_talk_half.png',
    ...states.flatMap((state) => [
      `expressions/brows/brow_${state}.png`,
      `expressions/eyes/eye_${state}.png`,
      `expressions/mouths/mouth_${state}.png`,
    ]),
  ];

  for (const file of [...requiredLayers, ...presets.map((file) => path.relative(dir, file)), 'rig-metadata.json']) {
    if (!fs.statSync(path.join(dir, file), { throwIfNoEntry: false })?.isFile()) {
      console.error(`MISSING REQUIRED RIG FILE: ${file}`);
      process.exit(1);
    }
  }

  // 3. Verify every non-preset PNG is 512x640
  const layerPngs = collectLayerPngs(dir);
  for (const f of layerPngs) {
    const meta = await sharp(f).metadata();
    if (meta.width !== 512 || meta.height !== 640) {
      console.error(`INVALID ARTBOARD DIMENSION (${meta.width}x${meta.height}, expected 512x640): ${f}`);
      process.exit(1);
    }
  }

  // 4. Build Overview QA Sheet (bang-tong-hop-<slug>.png, 4x2 grid of 300x380 cells on #E8DFC4)
  const cols = 4;
  const rows = 2;
  const cw = 300;
  const ch = 380;
  const sheetW = cols * cw;
  const sheetH = rows * ch;

  const composites = [];
  let svgShapes = '';

  for (let i = 0; i < presets.length; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const cx = c * cw;
    const cy = r * ch;

    const meta = await sharp(presets[i]).metadata();
    const sc = Math.min((cw - 20) / meta.width, (ch - 44) / meta.height);
    const dw = Math.max(1, Math.trunc(meta.width * sc));
    const dh = Math.max(1, Math.trunc(meta.height * sc));
    const dx = cx + Math.trunc((cw - dw) / 2);
    const dy = cy + 8 + Math.trunc((ch - 44 - dh) / 2);

    const resizedBuf = await sharp(presets[i])
      .resize(dw, dh, { fit: 'fill', kernel: 'lanczos3' })
      .png()
      .toBuffer();

    composites.push({ input: resizedBuf, left: dx, top: dy });

    const label = path.basename(presets[i], path.extname(presets[i]));
    svgShapes += `
      <rect x="${cx + 1}" y="${cy + 1}" width="${cw - 2}" height="${ch - 2}" fill="none" stroke="rgba(150,130,110,0.706)" stroke-width="2" />
      <text x="${cx + 12}" y="${cy + ch - 14}" font-family="Menlo, Monaco, Consolas, monospace" font-weight="700" font-size="16" fill="#3C281E">${escapeXml(label)}</text>`;
  }

  const overlaySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sheetW}" height="${sheetH}" viewBox="0 0 ${sheetW} ${sheetH}">
  ${svgShapes}
</svg>`;

  const overlayPng = new Resvg(overlaySvg, {
    fitTo: { mode: 'original' },
    background: 'rgba(0,0,0,0)',
    font: { loadSystemFonts: true },
  })
    .render()
    .asPng();

  composites.push({ input: overlayPng, left: 0, top: 0 });

  const sheetPath = path.join(dir, `bang-tong-hop-${slug}.png`);
  await sharp({
    create: {
      width: sheetW,
      height: sheetH,
      channels: 4,
      background: { r: 232, g: 223, b: 196, alpha: 1 },
    },
  })
    .composite(composites)
    .png()
    .toFile(sheetPath);

  console.log(`PASS: Verified ${layerPngs.length} modular 512x640 PNG layers + ${presets.length} presets -> ${sheetPath}`);
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
