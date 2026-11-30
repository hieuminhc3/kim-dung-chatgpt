#!/usr/bin/env node
/**
 * Kim Dung 2D Background Builder (macOS/Linux/Windows Node.js replacement for build-background.ps1)
 *
 * Usage:
 *   node build-background.mjs --spec <spec.json> [--raw-plate <raw.png>] [--out <boi-canh>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const sharp = require('sharp');
const { Resvg } = require('@resvg/resvg-js');

function parseArgs(argv) {
  const out = {
    spec: null,
    rawPlate: null,
    outDir: path.resolve(process.cwd(), 'boi-canh'),
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--spec' && argv[i + 1]) out.spec = path.resolve(process.cwd(), argv[++i]);
    else if (a === '--raw-plate' && argv[i + 1]) out.rawPlate = path.resolve(process.cwd(), argv[++i]);
    else if ((a === '--out' || a === '--out-dir') && argv[i + 1]) out.outDir = path.resolve(process.cwd(), argv[++i]);
  }
  if (!out.spec || !fs.existsSync(out.spec)) {
    console.error('Usage: node build-background.mjs --spec <spec.json> [--raw-plate <raw.png>] [--out <boi-canh>]');
    process.exit(1);
  }
  return out;
}

/**
 * Exact port of KimDungBgEngine.ClampAndGrade from build-background.ps1.
 * Operates in-place on an RGBA buffer (4 bytes per pixel: R, G, B, A).
 * mode: 0 = day, 1 = sunset, 2 = night
 */
function clampAndGrade(buf, w, h, mode) {
  for (let y = 0; y < h; y++) {
    const yf = y / h;
    const row = y * w * 4;
    for (let x = 0; x < w; x++) {
      const idx = row + x * 4;
      let r = buf[idx];
      let g = buf[idx + 1];
      let b = buf[idx + 2];

      if (mode === 1) {
        // Sunset Relighting
        const skyBlend = Math.max(0.0, 1.0 - yf * 1.8);
        r = r * (0.94 + 0.05 * skyBlend) + 12.0 * (1.0 - Math.abs(yf - 0.42));
        g = g * (0.78 - 0.04 * skyBlend) + 4.0;
        b = b * (0.74 + 0.12 * skyBlend) + 8.0 * skyBlend;
      } else if (mode === 2) {
        // Night Relighting
        const skyDark = yf < 0.45 ? 0.36 + 0.35 * (yf / 0.45) : 0.72;
        r = r * 0.42 * skyDark + 14.0;
        g = g * 0.48 * skyDark + 18.0;
        b = b * 0.68 * skyDark + 32.0;
      }

      // Hard Constraint #5: Clamp luminance L in [12%, 93%], zero #FFFFFF or #000000
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (lum > 237.0) {
        const s = 237.0 / lum;
        r *= s;
        g *= s;
        b *= s;
      } else if (lum < 31.0) {
        const lift = 31.0 - lum;
        r += lift;
        g += lift;
        b += lift * 1.08;
      }

      buf[idx] = Math.max(20, Math.min(250, Math.round(r)));
      buf[idx + 1] = Math.max(18, Math.min(244, Math.round(g)));
      buf[idx + 2] = Math.max(18, Math.min(238, Math.round(b)));
      buf[idx + 3] = 255;
    }
  }
}

async function fitCanvasRgba(inputPath, tw, th) {
  const { data: rotData, info: rotInfo } = await sharp(inputPath)
    .rotate()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const tAsp = tw / th;
  const sAsp = rotInfo.width / rotInfo.height;
  const fit = Math.abs(sAsp - tAsp) < 0.02 ? 'fill' : 'cover';

  const { data } = await sharp(rotData, {
    raw: { width: rotInfo.width, height: rotInfo.height, channels: 4 },
  })
    .resize(tw, th, { fit, position: 'centre', kernel: 'lanczos3' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  return Buffer.from(data);
}

async function saveRawRgbaPng(buf, w, h, outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toFile(outPath);
}

function buildNightMoonStarsSvg(w, h) {
  const mx = Math.trunc(w * 0.27);
  const my = Math.trunc(h * 0.10);
  const haloOpacity = (36 / 255).toFixed(4);
  const starOpacity = (190 / 255).toFixed(4);
  const starPts = [
    [0.16, 0.04, 3],
    [0.20, 0.07, 2],
    [0.23, 0.03, 3],
    [0.32, 0.045, 2],
    [0.36, 0.085, 3],
    [0.43, 0.075, 3],
    [0.48, 0.04, 2],
    [0.56, 0.035, 2],
    [0.65, 0.05, 3],
    [0.75, 0.04, 3],
  ];

  let stars = '';
  for (const [xf, yf, r] of starPts) {
    const cx = Math.trunc(w * xf) + r;
    const cy = Math.trunc(h * yf) + r;
    stars += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#EEF2FA" fill-opacity="${starOpacity}" />`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <circle cx="${mx}" cy="${my}" r="64" fill="#F8F0DA" fill-opacity="${haloOpacity}" />
  <circle cx="${mx}" cy="${my}" r="31" fill="#F6EEDA" />
  ${stars}
</svg>`;
}

async function main() {
  const args = parseArgs(process.argv);
  const cfg = JSON.parse(fs.readFileSync(args.spec, 'utf8'));
  const slug = cfg.slug;
  if (!slug) {
    throw new Error(`Spec JSON missing required "slug" field: ${args.spec}`);
  }

  const outDir = path.resolve(args.outDir);
  const sceneDir = path.join(outDir, slug);
  fs.mkdirSync(path.join(sceneDir, 'layers'), { recursive: true });
  fs.mkdirSync(path.join(sceneDir, 'presets'), { recursive: true });
  fs.mkdirSync(path.join(sceneDir, 'svg'), { recursive: true });

  const isOverscan = cfg.canvas?.overscan === true;
  const targetW = cfg.canvas?.width ? Number(cfg.canvas.width) : isOverscan ? 2160 : 1920;
  const targetH = cfg.canvas?.height ? Number(cfg.canvas.height) : isOverscan ? 1215 : 1080;

  // 1. Run render-fx-and-templates.js for 05_fx_lighting.png (and procedural base if mode === "procedural_vector")
  const fxScript = path.join(__dirname, 'render-fx-and-templates.js');
  execFileSync(process.execPath, [fxScript, '--spec', args.spec, '--out', outDir], {
    stdio: 'inherit',
  });

  // 2. Fit/cover-crop raw plate if provided, else verify procedural base plate exists
  const basePlatePath = path.join(sceneDir, 'layers', '00_illustrated_base_plate.png');
  if (args.rawPlate) {
    if (!fs.existsSync(args.rawPlate)) {
      throw new Error(`--raw-plate file not found: ${args.rawPlate}`);
    }
    const fittedBuf = await fitCanvasRgba(args.rawPlate, targetW, targetH);
    clampAndGrade(fittedBuf, targetW, targetH, 0);
    await saveRawRgbaPng(fittedBuf, targetW, targetH, basePlatePath);
  } else if (!fs.existsSync(basePlatePath)) {
    throw new Error(
      `Missing base plate! Provide --raw-plate <image> for illustrated_plate mode or use mode='procedural_vector'.`
    );
  }

  // 3. Load and calibrate 00_illustrated_base_plate.png
  const { data: baseRaw } = await sharp(basePlatePath)
    .resize(targetW, targetH, { fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const baseBuf = Buffer.from(baseRaw);
  clampAndGrade(baseBuf, targetW, targetH, 0);
  await saveRawRgbaPng(baseBuf, targetW, targetH, basePlatePath);

  // 4. Group C Desk Extraction: layers/04_fg_frame_or_desk.png
  if (typeof cfg.group === 'string' && cfg.group.startsWith('C')) {
    const yDeskRaw = cfg.stage?.yDesk ?? 753;
    const yDesk = Math.max(0, Math.min(targetH, Math.trunc(Number(yDeskRaw))));
    const deskBuf = Buffer.alloc(targetW * targetH * 4);
    if (yDesk < targetH) {
      const startByte = yDesk * targetW * 4;
      baseBuf.copy(deskBuf, startByte, startByte);
      for (let i = startByte + 3; i < deskBuf.length; i += 4) {
        deskBuf[i] = 255;
      }
    }
    const deskPath = path.join(sceneDir, 'layers', '04_fg_frame_or_desk.png');
    await saveRawRgbaPng(deskBuf, targetW, targetH, deskPath);
  }

  // 5. Composite main output (00_illustrated_base_plate.png + 05_fx_lighting.png)
  const fxPath = path.join(sceneDir, 'layers', '05_fx_lighting.png');
  let mainBuf;
  if (fs.existsSync(fxPath)) {
    const { data: fxComp } = await sharp(baseBuf, {
      raw: { width: targetW, height: targetH, channels: 4 },
    })
      .composite([{ input: fxPath, left: 0, top: 0 }])
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    mainBuf = Buffer.from(fxComp);
  } else {
    mainBuf = Buffer.from(baseBuf);
  }
  clampAndGrade(mainBuf, targetW, targetH, 0);

  const topLevelPng = path.join(outDir, `${slug}.png`);
  const previewPrimary = path.join(sceneDir, 'presets', 'preview_primary.png');
  await saveRawRgbaPng(mainBuf, targetW, targetH, topLevelPng);
  await saveRawRgbaPng(mainBuf, targetW, targetH, previewPrimary);

  // 6. Generate Time-of-Day Variants if requested in spec.timeVariants
  const variants = Array.isArray(cfg.timeVariants) ? cfg.timeVariants : [];

  if (variants.includes('sunset')) {
    const sunBuf = Buffer.from(baseBuf);
    clampAndGrade(sunBuf, targetW, targetH, 1);
    await saveRawRgbaPng(sunBuf, targetW, targetH, path.join(sceneDir, 'presets', 'preview_sunset.png'));
  }

  if (variants.includes('night')) {
    const nitBuf = Buffer.from(baseBuf);
    clampAndGrade(nitBuf, targetW, targetH, 2);
    const moonSvg = buildNightMoonStarsSvg(targetW, targetH);
    const moonPng = new Resvg(moonSvg, {
      fitTo: { mode: 'original' },
      background: 'rgba(0,0,0,0)',
    })
      .render()
      .asPng();
    await sharp(nitBuf, { raw: { width: targetW, height: targetH, channels: 4 } })
      .composite([{ input: moonPng, left: 0, top: 0 }])
      .png()
      .toFile(path.join(sceneDir, 'presets', 'preview_night.png'));
  }

  // 7. Copy spec to boi-canh/<slug>/boi-canh.spec.json
  const destSpecPath = path.join(sceneDir, 'boi-canh.spec.json');
  if (path.resolve(args.spec) !== path.resolve(destSpecPath)) {
    fs.copyFileSync(args.spec, destSpecPath);
  }

  console.log(`BUILT BACKGROUND [${slug}] (${targetW}x${targetH}) -> ${topLevelPng}`);
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
