#!/usr/bin/env node
/**
 * Kim Dung 2D Background VFX & Procedural Template Compiler (SVG -> Lossless PNG)
 * Used by build-background.ps1 inside skill `tao-boi-canh-2d`:
 *  1. Renders separated transparent 1080p VFX layers (snow, embers, mist, desk_lamp, bamboo_leaves, none)
 *  2. Renders complete procedural vector backgrounds for Group D (Parchment, Timeline Scroll, Wood Scroll)
 *     and Group E1 (Dark Weapon/Skill Studio) directly from <slug>.spec.json!
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function loadResvg() {
  const candidates = [
    path.join(__dirname, 'node_modules', '@resvg', 'resvg-js'),
    path.resolve(__dirname, '../../tao-nhan-vat-2d/scripts/node_modules/@resvg/resvg-js'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return require(c).Resvg;
  }
  console.log('Installing @resvg/resvg-js in tao-boi-canh-2d/scripts...');
  execSync('npm install --no-audit --no-fund', { cwd: __dirname, stdio: 'inherit' });
  return require('@resvg/resvg-js').Resvg;
}

const Resvg = loadResvg();

function parseArgs(argv) {
  const out = { spec: null, outDir: path.resolve(process.cwd(), 'boi-canh') };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--spec' && argv[i + 1]) out.spec = path.resolve(process.cwd(), argv[++i]);
    else if (argv[i] === '--out' && argv[i + 1]) out.outDir = path.resolve(process.cwd(), argv[++i]);
  }
  if (!out.spec || !fs.existsSync(out.spec)) {
    console.error('Usage: node render-fx-and-templates.js --spec <path/to/scene.spec.json> [--out <boi-canh-dir>]');
    process.exit(1);
  }
  return out;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wrapSvg(body, defs, w, h) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="geometricPrecision">
  <defs>${defs || ''}</defs>
  ${body}
</svg>`;
}

function saveSvgPng(svgStr, pngPath, svgPath) {
  fs.mkdirSync(path.dirname(pngPath), { recursive: true });
  if (svgPath) {
    fs.mkdirSync(path.dirname(svgPath), { recursive: true });
    fs.writeFileSync(svgPath, svgStr, 'utf8');
  }
  const resvg = new Resvg(svgStr, {
    fitTo: { mode: 'original' },
    background: 'rgba(0,0,0,0)',
  });
  fs.writeFileSync(pngPath, resvg.render().asPng());
}

function escapeXml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ============================================================================
 * 1. SEPARATED TRANSPARENT VFX OVERLAYS (layers/05_fx_lighting.png)
 * ============================================================================ */
function buildFxSvg(fxCfg, w, h) {
  const type = (fxCfg && fxCfg.type) || 'none';
  const seed = (fxCfg && fxCfg.seed) || 2026;
  const rng = mulberry32(seed);

  if (type === 'snow') {
    const count = fxCfg.count || 112;
    let items = '';
    for (let i = 0; i < count; i++) {
      const x = Math.round(rng() * w);
      const y = Math.round(rng() * h);
      const near = i % 3 === 0;
      const r = near ? (3.8 + rng() * 2.2).toFixed(1) : (1.9 + rng() * 1.4).toFixed(1);
      const op = (near ? 0.72 + rng() * 0.18 : 0.44 + rng() * 0.2).toFixed(2);
      items += `<circle cx="${x}" cy="${y}" r="${r}" fill="#FAF6EC" opacity="${op}" />`;
      if (near && i % 9 === 0) {
        items += `<line x1="${x - 26}" y1="${y + 2}" x2="${x + 18}" y2="${y - 2}" stroke="#FAF6EC" stroke-width="1.3" opacity="0.28" stroke-linecap="round" />`;
      }
    }
    return wrapSvg(`<g id="fx-snow">${items}</g>`, '', w, h);
  }

  if (type === 'embers') {
    const count = fxCfg.count || 56;
    let items = '';
    for (let i = 0; i < count; i++) {
      const ex = Math.round(rng() * w);
      const ey = Math.round(rng() * (h * 0.88));
      const rx = (3.2 + rng() * 4.2).toFixed(1);
      const ry = (1.6 + rng() * 2.0).toFixed(1);
      const rot = Math.round(-25 - rng() * 30);
      const col = i % 2 === 0 ? '#FFD45C' : '#FF7A33';
      const op = (0.68 + rng() * 0.26).toFixed(2);
      items += `<ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${ex} ${ey})" fill="${col}" opacity="${op}" />`;
    }
    return wrapSvg(`<g id="fx-embers">${items}</g>`, '', w, h);
  }

  if (type === 'mist') {
    const defs = `
      <linearGradient id="mist-band" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F2E9D8" stop-opacity="0" />
        <stop offset="55%" stop-color="#F2E9D8" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#F2E9D8" stop-opacity="0" />
      </linearGradient>`;
    const body = `
      <rect x="0" y="${Math.round(h * 0.36)}" width="${w}" height="${Math.round(h * 0.32)}" fill="url(#mist-band)" />`;
    return wrapSvg(body, defs, w, h);
  }

  if (type === 'bamboo_leaves') {
    const count = fxCfg.count || 28;
    let items = '';
    for (let i = 0; i < count; i++) {
      const lx = Math.round(rng() * w);
      const ly = Math.round(rng() * (h * 0.85));
      const rot = Math.round(-35 + rng() * 50);
      const s = (0.8 + rng() * 0.6).toFixed(2);
      const col = i % 3 === 0 ? '#8C7254' : '#6A7D56';
      items += `<path d="M 0 0 Q 12 -5, 26 0 Q 12 5, 0 0 Z" fill="${col}" opacity="0.78" transform="translate(${lx},${ly}) rotate(${rot}) scale(${s})" />`;
    }
    return wrapSvg(`<g id="fx-bamboo-leaves">${items}</g>`, '', w, h);
  }

  if (type === 'desk_lamp') {
    const lcx = fxCfg.lampCx != null ? Number(fxCfg.lampCx) : 0.24;
    const lcy = fxCfg.lampCy != null ? Number(fxCfg.lampCy) : 0.58;
    const sx = fxCfg.steamX != null ? Math.round(Number(fxCfg.steamX)) : 502;
    const sy = fxCfg.steamY != null ? Math.round(Number(fxCfg.steamY)) : 644;
    const defs = `
      <radialGradient id="lamp-cone" cx="${Math.round(lcx * 100)}%" cy="${Math.round(lcy * 100)}%" r="34%">
        <stop offset="0%" stop-color="#F6C868" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#F6C868" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="lamp-beam" x1="0" y1="0" x2="0.25" y2="1">
        <stop offset="0%" stop-color="#F9D67A" stop-opacity="0.34" />
        <stop offset="68%" stop-color="#F6C460" stop-opacity="0.15" />
        <stop offset="100%" stop-color="#F6C460" stop-opacity="0.02" />
      </linearGradient>`;
    const body = `
      <polygon points="326,580 398,524 686,804 256,806" fill="url(#lamp-beam)" />
      <ellipse cx="${Math.round(w * lcx)}" cy="${Math.round(h * lcy)}" rx="${Math.round(w * 0.24)}" ry="${Math.round(h * 0.24)}" fill="url(#lamp-cone)" />
      <path d="M ${sx - 13} ${sy - 2} C ${sx - 25} ${sy - 28}, ${sx + 1} ${sy - 50}, ${sx - 11} ${sy - 78} M ${sx + 13} ${sy + 2} C ${sx + 1} ${sy - 24}, ${sx + 25} ${sy - 46}, ${sx + 15} ${sy - 72}"
            fill="none" stroke="#FAF0DC" stroke-width="5.2" stroke-linecap="round" opacity="0.46" />`;
    return wrapSvg(body, defs, w, h);
  }

  return wrapSvg('<g id="fx-none"></g>', '', w, h);
}

/* ============================================================================
 * 2. PROCEDURAL VECTOR BACKGROUNDS (Group D Parchment/Timeline & Group E1 Dark)
 * ============================================================================ */
function buildProceduralScene(spec, sceneDir, w, h) {
  const grp = spec.group || 'D2_timeline_scroll';

  if (grp.startsWith('E1')) {
    const leftCol = (spec.studio && spec.studio.leftGlow) || '#B86B35';
    const rightCol = (spec.studio && spec.studio.rightGlow) || '#6D8FB5';
    const defs = `
      <radialGradient id="bg-dark" cx="50%" cy="50%" r="72%">
        <stop offset="0%" stop-color="#484148" />
        <stop offset="100%" stop-color="#221E25" />
      </radialGradient>
      <radialGradient id="glow-l" cx="18%" cy="52%" r="38%">
        <stop offset="0%" stop-color="${leftCol}" stop-opacity="0.42" />
        <stop offset="100%" stop-color="${leftCol}" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glow-r" cx="82%" cy="50%" r="38%">
        <stop offset="0%" stop-color="${rightCol}" stop-opacity="0.42" />
        <stop offset="100%" stop-color="${rightCol}" stop-opacity="0" />
      </radialGradient>`;
    const body = `
      <rect width="${w}" height="${h}" fill="url(#bg-dark)" />
      <rect width="${w}" height="${h}" fill="url(#glow-l)" />
      <rect width="${w}" height="${h}" fill="url(#glow-r)" />`;
    const svg = wrapSvg(body, defs, w, h);
    saveSvgPng(svg, path.join(sceneDir, 'layers', '00_illustrated_base_plate.png'), path.join(sceneDir, 'svg', '00_base.svg'));
    return;
  }

  // Group D1 / D2: Parchment & Timeline Scroll
  const tl = spec.timeline || {};
  const cCenter = tl.parchmentCenter || '#EBDDC1';
  const cCorner = tl.parchmentCorner || '#C2B59E';
  const axisY = tl.axisY || 736;
  const axisH = tl.axisHeight || 14;

  const defs = `
    <radialGradient id="parchment-vig" cx="50%" cy="48%" r="74%">
      <stop offset="0%" stop-color="${cCenter}" />
      <stop offset="68%" stop-color="#E1D3B8" />
      <stop offset="100%" stop-color="${cCorner}" />
    </radialGradient>
    <linearGradient id="ink-mtn-far" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#DFD2B8" stop-opacity="0.88" />
      <stop offset="100%" stop-color="${cCenter}" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="ink-mtn-near" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#D5C7AD" stop-opacity="0.92" />
      <stop offset="100%" stop-color="#DFD2B8" stop-opacity="0.1" />
    </linearGradient>`;

  // Layer 00: Parchment base with radial vignette
  const l00 = `<rect width="${w}" height="${h}" fill="url(#parchment-vig)" />`;

  // Layer 01: Lineless Ink-Wash Mountains (0px stroke, dL = -4% to -6%)
  const l01 = `
    <g id="ink-wash-mountains">
      <path d="M 0 540 Q 220 435, 480 495 Q 760 560, 1080 410 Q 1390 275, 1680 445 Q 1810 510, 1920 475 L 1920 880 L 0 880 Z"
            fill="url(#ink-mtn-far)" />
      <path d="M 0 820 Q 310 695, 640 785 Q 980 875, 1340 725 Q 1650 605, 1920 740 L 1920 1080 L 0 1080 Z"
            fill="url(#ink-mtn-near)" />
    </g>`;

  // Layer 02: Timeline Axis, Dynasty Strip, Book Spans & Red Year Milestones
  let dynSvg = '';
  for (const d of tl.dynasties || []) {
    const dw = d.endX - d.startX;
    const midX = d.startX + dw * 0.5;
    dynSvg += `
      <rect x="${d.startX}" y="${axisY + Math.round(axisH / 2) + 5}" width="${dw}" height="36" fill="${d.color || '#55708A'}" />
      <text x="${midX}" y="${axisY + Math.round(axisH / 2) + 30}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="24" fill="#F5EFE2">${escapeXml(d.label)}</text>`;
  }

  let bookSvg = '';
  for (const b of tl.bookSpans || []) {
    const bw = b.endX - b.startX;
    const by = axisY - Math.round(axisH / 2) - 66;
    bookSvg += `
      <g>
        <rect x="${b.startX}" y="${by}" width="${bw}" height="58" rx="12" fill="${b.color || '#9E4B3B'}" stroke="#4D241C" stroke-width="3" />
        <rect x="${b.startX + 5}" y="${by + 5}" width="${bw - 10}" height="48" rx="8" fill="none" stroke="#D89B8C" stroke-width="1.8" opacity="0.65" />
        <text x="${b.startX + bw * 0.5}" y="${by + 38}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="29" fill="#FAF3E6">${escapeXml(b.title)}</text>
      </g>`;
  }

  let mileSvg = '';
  for (const m of tl.milestones || []) {
    const tagW = 116;
    const tagH = 56;
    const tx = m.x - tagW * 0.5;
    const ty = m.tagY || 420;
    mileSvg += `
      <g>
        <line x1="${m.x}" y1="${ty + tagH}" x2="${m.x}" y2="${axisY}" stroke="#8C3A2B" stroke-width="4.5" />
        <circle cx="${m.x}" cy="${axisY}" r="6.5" fill="#BD4533" />
        <rect x="${tx}" y="${ty}" width="${tagW}" height="${tagH}" rx="4" fill="#BD4533" stroke="#5A221A" stroke-width="2" />
        <rect x="${tx + 4}" y="${ty + 4}" width="${tagW - 8}" height="${tagH - 8}" rx="2" fill="none" stroke="#F2E5CE" stroke-width="1.8" />
        <text x="${m.x}" y="${ty + 38}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="28" fill="#FAF4E8">${escapeXml(m.year)}</text>
        ${m.caption ? `<text x="${m.x}" y="${ty - 16}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="32" fill="#2B1E19">${escapeXml(m.caption)}</text>` : ''}
      </g>`;
  }

  const isTimeline = grp.startsWith('D2');
  const l02 = isTimeline
    ? `<g id="timeline-graphics">
         ${dynSvg}
         <rect x="0" y="${axisY - Math.round(axisH / 2)}" width="${w}" height="${axisH}" fill="#2D1E14" />
         ${bookSvg}
         ${mileSvg}
       </g>`
    : '<g id="parchment-clean"></g>';

  saveSvgPng(wrapSvg(l00, defs, w, h), path.join(sceneDir, 'layers', '00_sky_backdrop.png'), path.join(sceneDir, 'svg', '00_parchment.svg'));
  saveSvgPng(wrapSvg(l01, defs, w, h), path.join(sceneDir, 'layers', '01_far_vista.png'), path.join(sceneDir, 'svg', '01_ink_mountains.svg'));
  saveSvgPng(wrapSvg(l02, defs, w, h), path.join(sceneDir, 'layers', '02_midground_arch.png'), path.join(sceneDir, 'svg', '02_timeline_elements.svg'));
  saveSvgPng(wrapSvg(`${l00}\n${l01}\n${l02}`, defs, w, h), path.join(sceneDir, 'layers', '00_illustrated_base_plate.png'), path.join(sceneDir, 'svg', 'full_procedural.svg'));
}

function main() {
  const args = parseArgs(process.argv);
  const spec = JSON.parse(fs.readFileSync(args.spec, 'utf8'));
  const slug = spec.slug;
  if (!slug) throw new Error('Spec JSON missing required "slug" field.');

  const isOverscan = spec.canvas && spec.canvas.overscan === true;
  const w = (spec.canvas && spec.canvas.width) || (isOverscan ? 2160 : 1920);
  const h = (spec.canvas && spec.canvas.height) || (isOverscan ? 1215 : 1080);

  const sceneDir = path.join(args.outDir, slug);
  fs.mkdirSync(path.join(sceneDir, 'layers'), { recursive: true });
  fs.mkdirSync(path.join(sceneDir, 'svg'), { recursive: true });
  fs.mkdirSync(path.join(sceneDir, 'presets'), { recursive: true });

  // 1. Render separated transparent VFX layer
  const fxSvg = buildFxSvg(spec.fxOverlay || { type: 'none' }, w, h);
  saveSvgPng(fxSvg, path.join(sceneDir, 'layers', '05_fx_lighting.png'), path.join(sceneDir, 'svg', '05_fx_lighting.svg'));

  // 2. Render procedural base if mode === 'procedural_vector'
  if (spec.mode === 'procedural_vector') {
    buildProceduralScene(spec, sceneDir, w, h);
  }

  console.log(`Rendered VFX & vector layers for [${slug}] (${w}x${h}) -> ${sceneDir}`);
}

main();
