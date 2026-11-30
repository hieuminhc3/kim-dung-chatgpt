#!/usr/bin/env node
/**
 * Kim Dung 2D Background Verifier & QC Sheet Builder (replacement for verify-background.ps1)
 *
 * Usage:
 *   node verify-background.mjs --dir <boi-canh/slug> [--left-char <nhan-vat/slug>] [--right-char <nhan-vat/slug>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
const { Resvg } = require('@resvg/resvg-js');

function parseArgs(argv) {
  const out = {
    dir: null,
    leftChar: null,
    rightChar: null,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dir' && argv[i + 1]) out.dir = path.resolve(process.cwd(), argv[++i]);
    else if (a === '--left-char' && argv[i + 1]) out.leftChar = path.resolve(process.cwd(), argv[++i]);
    else if (a === '--right-char' && argv[i + 1]) out.rightChar = path.resolve(process.cwd(), argv[++i]);
  }
  if (!out.dir || !fs.existsSync(out.dir)) {
    console.error(
      'Usage: node verify-background.mjs --dir <boi-canh/slug> [--left-char <nhan-vat/slug>] [--right-char <nhan-vat/slug>]'
    );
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

function findCharPreset(charDir, isTimeline) {
  if (!charDir || !fs.existsSync(charDir)) return null;
  const presetsDir = path.join(charDir, 'expressions', 'presets');
  if (!fs.existsSync(presetsDir)) return null;

  const files = fs
    .readdirSync(presetsDir)
    .filter((f) => f.toLowerCase().endsWith('.png'))
    .sort();
  if (files.length === 0) return null;

  const primaryPrefix = isTimeline ? '08_' : '07_';
  const match =
    files.find((f) => f.startsWith(primaryPrefix)) ||
    files.find((f) => f.startsWith('01_')) ||
    files[0];
  return path.join(presetsDir, match);
}

function resolveDefaultCharDirs(explicitLeft, explicitRight) {
  const nvRoot = path.resolve(process.cwd(), 'nhan-vat');
  const availableDirs = fs.existsSync(nvRoot)
    ? fs
        .readdirSync(nvRoot, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => path.join(nvRoot, d.name))
        .filter((d) => findCharPreset(d, false) !== null)
        .sort()
    : [];

  let leftDir = explicitLeft;
  if (!leftDir) {
    const preferredLeft = [
      path.join(nvRoot, 'a-thanh'),
      path.join(nvRoot, 'duong-qua'),
      ...availableDirs,
    ];
    leftDir = preferredLeft.find((d) => findCharPreset(d, false) !== null) || null;
  }

  let rightDir = explicitRight;
  if (!rightDir) {
    const preferredRight = [
      path.join(nvRoot, 'tay-thi'),
      path.join(nvRoot, 'tieu-long-nu'),
      ...availableDirs.filter((d) => d !== leftDir),
      ...availableDirs,
    ];
    rightDir = preferredRight.find((d) => findCharPreset(d, false) !== null) || null;
  }

  return { leftDir, rightDir };
}

function auditPixels(buf, w, h, x1, y1, x2, y2) {
  let sum = 0;
  let sumSq = 0;
  let cnt = 0;
  let pureW = 0;
  let pureB = 0;
  let minL = 100.0;
  let maxL = 0.0;

  for (let y = 0; y < h; y++) {
    const row = y * w * 4;
    for (let x = 0; x < w; x++) {
      const i = row + x * 4;
      const r = buf[i];
      const g = buf[i + 1];
      const b = buf[i + 2];
      if (r === 255 && g === 255 && b === 255) pureW++;
      if (r === 0 && g === 0 && b === 0) pureB++;
      const l = ((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255.0) * 100.0;
      if (l < minL) minL = l;
      if (l > maxL) maxL = l;
      if (x >= x1 && x <= x2 && y >= y1 && y <= y2) {
        sum += l;
        sumSq += l * l;
        cnt++;
      }
    }
  }

  const mean = cnt > 0 ? sum / cnt : 0;
  const std = cnt > 0 ? Math.sqrt(Math.max(0, sumSq / cnt - mean * mean)) : 0;
  return { mean, std, pureW, pureB, minL, maxL };
}

/**
 * Resizes an image to (targetW, targetH), optionally flips horizontally,
 * and crops it if it would extend past the (canvasW, canvasH) bounds.
 */
async function prepareSpriteOverlay(filePath, targetW, targetH, destLeft, destTop, canvasW, canvasH, flipX = false) {
  let pipe = sharp(filePath).resize(targetW, targetH, { fit: 'fill' }).ensureAlpha();
  if (flipX) pipe = pipe.flop();

  const visLeft = Math.max(0, destLeft);
  const visTop = Math.max(0, destTop);
  const visRight = Math.min(canvasW, destLeft + targetW);
  const visBottom = Math.min(canvasH, destTop + targetH);
  const visW = visRight - visLeft;
  const visH = visBottom - visTop;
  if (visW <= 0 || visH <= 0) return null;

  if (visW !== targetW || visH !== targetH) {
    pipe = pipe.extract({
      left: visLeft - destLeft,
      top: visTop - destTop,
      width: visW,
      height: visH,
    });
  }

  const input = await pipe.png().toBuffer();
  return { input, left: visLeft, top: visTop };
}

function buildOverviewOverlaySvg(tiles, reportLines) {
  let shapes = '';
  for (const t of tiles) {
    shapes += `
      <rect x="${t.x - 2}" y="${t.y - 2}" width="924" height="514" fill="none" stroke="rgba(120,90,70,1)" stroke-width="2" />
      <text x="${t.x + 8}" y="${t.y + 501}" font-family="Menlo, Monaco, Consolas, monospace" font-weight="700" font-size="17" fill="#2D1E14">${escapeXml(t.label)}</text>`;
  }

  shapes += `<rect x="970" y="550" width="924" height="514" fill="none" stroke="rgba(120,90,70,1)" stroke-width="2" />`;

  let ry = 596;
  reportLines.forEach((line, idx) => {
    const isTitle = idx === 0;
    const fontFamily = isTitle ? 'Helvetica Neue, Arial, sans-serif' : 'Menlo, Monaco, Consolas, monospace';
    const fontSize = isTitle ? 21 : 17;
    shapes += `<text x="994" y="${ry}" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="#2D1E14">${escapeXml(line)}</text>`;
    ry += 40;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  ${shapes}
</svg>`;
}

async function main() {
  const args = parseArgs(process.argv);
  const dir = args.dir;
  const slug = path.basename(dir);

  let specPath = path.join(dir, 'boi-canh.spec.json');
  if (!fs.existsSync(specPath)) {
    const altSpec = path.join(dir, `${slug}.spec.json`);
    if (fs.existsSync(altSpec)) specPath = altSpec;
    else {
      console.error(`MISSING SPEC FILE: ${specPath}`);
      process.exit(1);
    }
  }

  const cfg = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const isOverscan = cfg.canvas?.overscan === true;
  const expW = cfg.canvas?.width ? Number(cfg.canvas.width) : isOverscan ? 2160 : 1920;
  const expH = cfg.canvas?.height ? Number(cfg.canvas.height) : isOverscan ? 1215 : 1080;

  // 1. Check required layers & dimensions
  const basePlatePath = path.join(dir, 'layers', '00_illustrated_base_plate.png');
  const fxPath = path.join(dir, 'layers', '05_fx_lighting.png');
  for (const [rel, reqPath] of [
    ['layers/00_illustrated_base_plate.png', basePlatePath],
    ['layers/05_fx_lighting.png', fxPath],
  ]) {
    if (!fs.existsSync(reqPath)) {
      console.error(`MISSING REQUIRED LAYER: ${rel}`);
      process.exit(1);
    }
    const meta = await sharp(reqPath).metadata();
    if (meta.width !== expW || meta.height !== expH) {
      console.error(`INVALID LAYER DIMENSION (${meta.width}x${meta.height}, expected ${expW}x${expH}): ${reqPath}`);
      process.exit(1);
    }
  }

  // 2. Locate preview_primary.png (or fallback preview_*.png)
  const presetsDir = path.join(dir, 'presets');
  let primaryPng = path.join(presetsDir, 'preview_primary.png');
  if (!fs.existsSync(primaryPng)) {
    const candidates = fs.existsSync(presetsDir)
      ? fs.readdirSync(presetsDir).filter((f) => f.startsWith('preview_') && f.endsWith('.png')).sort()
      : [];
    if (candidates.length === 0) {
      console.error(`MISSING PREVIEW FILE in ${presetsDir}`);
      process.exit(1);
    }
    primaryPng = path.join(presetsDir, candidates[0]);
  }

  // 3. Pixel audit on preview_primary.png
  const yH = cfg.stage?.yHorizon ? Number(cfg.stage.yHorizon) : Math.trunc(expH * 0.64);
  const yStand = cfg.stage?.yStand ? Number(cfg.stage.yStand) : Math.trunc(expH * 0.88);
  const leftX = cfg.stage?.leftActorX ? Number(cfg.stage.leftActorX) : Math.trunc(expW * 0.323);
  const rightX = cfg.stage?.rightActorX ? Number(cfg.stage.rightActorX) : Math.trunc(expW * 0.677);

  const { data: auditBuf, info: auditInfo } = await sharp(primaryPng)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const fy1 = Math.min(expH - 40, yH + 30);
  const fy2 = Math.min(expH - 20, Math.trunc(expH * 0.90));
  const stats = auditPixels(
    auditBuf,
    auditInfo.width,
    auditInfo.height,
    Math.trunc(expW * 0.24),
    fy1,
    Math.trunc(expW * 0.76),
    fy2
  );

  const floorL = Number(stats.mean.toFixed(1));
  const floorStd = Number(stats.std.toFixed(2));
  const pureW = stats.pureW;
  const pureB = stats.pureB;
  const minL = Number(stats.minL.toFixed(1));
  const maxL = Number(stats.maxL.toFixed(1));

  console.log(
    `AUDIT [${slug}]: minL=${minL}% maxL=${maxL}% floorL=${floorL}% floorStd=${floorStd}% #FFFFFF=${pureW} #000000=${pureB}`
  );

  if (pureW > 0 || pureB > 0) {
    console.error(`FAIL HARD CONSTRAINT #5: Found #FFFFFF=${pureW} or #000000=${pureB} pixels!`);
    process.exit(1);
  }

  // 4. Composite Character-Stage QC (1080p + 50%)
  const group = cfg.group || '';
  const isTimeline = /^D2/.test(group);
  const isHostStudio = /^C/.test(group);
  const isE1 = /^E1/.test(group);

  const nvRoot = path.resolve(process.cwd(), 'nhan-vat');
  const hostDefaultDir = path.join(nvRoot, 'nguoi-dan-it');
  const { leftDir, rightDir } = resolveDefaultCharDirs(
    args.leftChar || (isHostStudio && findCharPreset(hostDefaultDir, false) ? hostDefaultDir : null),
    args.rightChar
  );
  const leftPng = findCharPreset(leftDir, isTimeline);
  const rightPng = findCharPreset(rightDir, isTimeline);

  const composites = [];
  if (isTimeline) {
    if (leftPng) {
      const ov = await prepareSpriteOverlay(leftPng, 250, 290, 495, 195, expW, expH, false);
      if (ov) composites.push(ov);
    }
    if (rightPng) {
      const ov = await prepareSpriteOverlay(rightPng, 250, 290, 810, 80, expW, expH, false);
      if (ov) composites.push(ov);
    }
  } else if (isHostStudio) {
    const sc = cfg.stage?.actorScale ? Number(cfg.stage.actorScale) : 1.0;
    const sw = Math.round(512 * sc);
    const sh = Math.round(640 * sc);
    const hostX = cfg.stage?.leftActorX ? Number(cfg.stage.leftActorX) : Math.trunc(expW * 0.5);
    const topY = yStand - Math.round(564 * sc);
    if (leftPng) {
      const ov = await prepareSpriteOverlay(leftPng, sw, sh, hostX - Math.round(sw / 2), topY, expW, expH, false);
      if (ov) composites.push(ov);
    }
    const deskFgPath = path.join(dir, 'layers', '04_fg_frame_or_desk.png');
    if (fs.existsSync(deskFgPath)) {
      composites.push({ input: deskFgPath, left: 0, top: 0 });
    }
  } else if (!isE1) {
    const topY = yStand - 564;
    if (leftPng) {
      const ov = await prepareSpriteOverlay(leftPng, 512, 640, leftX - 256, topY, expW, expH, false);
      if (ov) composites.push(ov);
    }
    if (rightPng) {
      const ov = await prepareSpriteOverlay(rightPng, 512, 640, rightX - 256, topY, expW, expH, true);
      if (ov) composites.push(ov);
    }
  }

  composites.push({ input: fxPath, left: 0, top: 0 });

  fs.mkdirSync(presetsDir, { recursive: true });
  const qcFull = path.join(presetsDir, 'qc_stage_full_1080p.png');
  await sharp(basePlatePath)
    .resize(expW, expH, { fit: 'fill' })
    .composite(composites)
    .png()
    .toFile(qcFull);

  const halfW = Math.trunc(expW / 2);
  const halfH = Math.trunc(expH / 2);
  const qc50 = path.join(presetsDir, 'qc_with_character_50pct.png');
  await sharp(qcFull)
    .resize(halfW, halfH, { fit: 'fill', kernel: 'lanczos3' })
    .png()
    .toFile(qc50);

  // 5. Build 2x2 Visual QA Overview Sheet (1920x1080)
  const altCandidates = [
    path.join(presetsDir, 'preview_night.png'),
    path.join(presetsDir, 'preview_sunset.png'),
    path.join(presetsDir, 'preview_day_siege.png'),
    basePlatePath,
  ];
  const altVariant = altCandidates.find((p) => fs.existsSync(p)) || basePlatePath;

  const tiles = [
    { path: primaryPng, label: `1. Anh nen chinh (${expW}x${expH})`, x: 24, y: 18 },
    { path: altVariant, label: '2. Bien the thoi gian / Nen goc', x: 972, y: 18 },
    { path: qc50, label: `3. QC ghep nhan vat thu nho 50% (${halfW}x${halfH})`, x: 24, y: 552 },
  ];

  const tileBuffers = await Promise.all(
    tiles.map(async (t) => ({
      input: await sharp(t.path).resize(920, 480, { fit: 'fill', kernel: 'lanczos3' }).png().toBuffer(),
      left: t.x,
      top: t.y,
    }))
  );

  const yPct = Number(((yH / expH) * 100.0).toFixed(1));
  const reportLines = [
    `BANG KIEM DINH BOI CANH: ${cfg.name || slug}`,
    '--------------------------------------------------',
    `Slug / Nhom   : ${slug} (${group})`,
    `Khung xuat    : ${expW} x ${expH} px (PASS)`,
    `Y_horizon     : ${yH} px (${yPct}% H) [Chuan: 60%-68%]`,
    `Y_stand       : ${yStand} px`,
    `Do sang san L : ${floorL}% (stdL = ${floorStd}%)`,
    `Dai sang toan : L_min = ${minL}% .. L_max = ${maxL}%`,
    `Kiem tra mau  : #FFFFFF = ${pureW} | #000000 = ${pureB} (PASS)`,
    `Lop VFX tach  : ${cfg.fxOverlay?.type || 'none'} (layers/05_fx_lighting.png)`,
    'Ket luan QC   : PASS CHUAN SAN XUAT 1080P',
  ];

  const overlaySvg = buildOverviewOverlaySvg(tiles, reportLines);
  const overlayPng = new Resvg(overlaySvg, {
    fitTo: { mode: 'original' },
    background: 'rgba(0,0,0,0)',
    font: { loadSystemFonts: true },
  })
    .render()
    .asPng();

  const sheetPath = path.join(dir, `bang-tong-hop-${slug}.png`);
  await sharp({
    create: {
      width: 1920,
      height: 1080,
      channels: 4,
      background: { r: 235, g: 221, b: 193, alpha: 1 },
    },
  })
    .composite([...tileBuffers, { input: overlayPng, left: 0, top: 0 }])
    .png()
    .toFile(sheetPath);

  console.log(
    `PASS: [${slug}] ${expW}x${expH} | Y_horizon=${yPct}%H | Floor L=${floorL}% (stdL=${floorStd}%) | #FFFFFF=0 #000000=0 -> ${sheetPath}`
  );
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
