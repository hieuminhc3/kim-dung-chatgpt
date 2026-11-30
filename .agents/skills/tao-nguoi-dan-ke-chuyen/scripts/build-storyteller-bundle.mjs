#!/usr/bin/env node
/**
 * Storyteller Character + Host Studio Bundle Compiler (`tao-nguoi-dan-ke-chuyen`)
 *
 * Orchestrates:
 *   1. Narrator character compilation & verification via `tao-nhan-vat-2d`
 *   2. Parameterized 1920x1080 Host Studio SVG -> PNG multi-layer compilation
 *      (wall, wall props, true alpha-cut foreground desk + props, separated VFX)
 *      + luminance lock [12%, 93%] via `tao-boi-canh-2d` + 50% Host-behind-desk QC.
 *
 * Usage:
 *   node build-storyteller-bundle.mjs \
 *     [--char-spec <nhan-vat/slug/slug.spec.json>] \
 *     [--room-spec <boi-canh/slug/slug.spec.json>] \
 *     [--char-out nhan-vat] \
 *     [--room-out boi-canh]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const SKILLS_ROOT = path.resolve(__dirname, '..', '..');
const CHAR_SKILL_SCRIPTS = path.join(SKILLS_ROOT, 'tao-nhan-vat-2d', 'scripts');
const BG_SKILL_SCRIPTS = path.join(SKILLS_ROOT, 'tao-boi-canh-2d', 'scripts');

function loadModuleFromSkills(modName) {
  const candidates = [
    path.join(BG_SKILL_SCRIPTS, 'node_modules', modName),
    path.join(CHAR_SKILL_SCRIPTS, 'node_modules', modName),
    modName,
  ];
  for (const c of candidates) {
    try {
      return require(c);
    } catch (_) {
      // try next candidate
    }
  }
  throw new Error(`Missing required module "${modName}". Install dependencies in tao-boi-canh-2d/scripts.`);
}

const { Resvg } = loadModuleFromSkills('@resvg/resvg-js');
const sharp = loadModuleFromSkills('sharp');

const W = 1920;
const H = 1080;
const INK_FG = '#241710';
const INK_MID = '#35241B';

function parseArgs(argv) {
  const out = {
    charSpec: null,
    roomSpec: null,
    charOut: path.resolve(process.cwd(), 'nhan-vat'),
    roomOut: path.resolve(process.cwd(), 'boi-canh'),
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--char-spec' && argv[i + 1]) out.charSpec = path.resolve(process.cwd(), argv[++i]);
    else if (a === '--room-spec' && argv[i + 1]) out.roomSpec = path.resolve(process.cwd(), argv[++i]);
    else if (a === '--char-out' && argv[i + 1]) out.charOut = path.resolve(process.cwd(), argv[++i]);
    else if (a === '--room-out' && argv[i + 1]) out.roomOut = path.resolve(process.cwd(), argv[++i]);
  }
  if (!out.charSpec && !out.roomSpec) {
    console.error(
      'Usage: node build-storyteller-bundle.mjs [--char-spec <char.spec.json>] [--room-spec <room.spec.json>] [--char-out nhan-vat] [--room-out boi-canh]'
    );
    process.exit(1);
  }
  return out;
}

function wrapSvg(body, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="geometricPrecision">
  <defs>${defs}</defs>
  ${body}
</svg>`;
}

function renderToPng(svgStr, pngPath, svgPath) {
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

/**
 * Clamp luminance L in [12%, 93%] on opaque pixels of alpha-cut foreground layers
 * so 04_fg_frame_or_desk.png matches 00_illustrated_base_plate.png color calibration.
 */
async function clampAlphaLayerPng(pngPath) {
  const { data, info } = await sharp(pngPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const buf = Buffer.from(data);
  for (let i = 0; i < buf.length; i += 4) {
    if (buf[i + 3] === 0) continue;
    let r = buf[i];
    let g = buf[i + 1];
    let b = buf[i + 2];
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
    buf[i] = Math.max(20, Math.min(250, Math.round(r)));
    buf[i + 1] = Math.max(18, Math.min(244, Math.round(g)));
    buf[i + 2] = Math.max(18, Math.min(238, Math.round(b)));
  }
  await sharp(buf, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(pngPath);
}

function buildCenterWallPropSvg(propType) {
  if (propType === 'none') return { defs: '', body: '' };

  if (propType === 'wuxia_sword') {
    return {
      defs: '',
      body: `
    <g id="wall-sword">
      <path d="M 744 176 L 774 166 L 1068 166 L 1068 186 L 774 186 Z" fill="#465060" opacity="0.5"/>
      <rect x="836" y="136" width="22" height="66" rx="4" fill="#6A4530" stroke="${INK_MID}" stroke-width="3"/>
      <rect x="1062" y="136" width="22" height="66" rx="4" fill="#6A4530" stroke="${INK_MID}" stroke-width="3"/>
      <path d="M 738 168 L 776 156 L 1054 156 L 1054 180 L 776 180 Z" fill="#D4DDE6" stroke="${INK_MID}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M 744 168 L 1054 168 L 1054 180 L 776 180 Z" fill="#A9B6C4"/>
      <line x1="754" y1="168" x2="1050" y2="168" stroke="#6E7C8A" stroke-width="1.8"/>
      <path d="M 1052 142 C 1064 142, 1070 154, 1070 168 C 1070 182, 1064 194, 1052 194 C 1056 184, 1056 152, 1052 142 Z" fill="#CFA454" stroke="${INK_MID}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="1070" y="159" width="82" height="18" rx="4" fill="#5D3A29" stroke="${INK_MID}" stroke-width="3.2"/>
      <g stroke="#3A2217" stroke-width="2.2">
        <line x1="1086" y1="160" x2="1082" y2="176"/>
        <line x1="1102" y1="160" x2="1098" y2="176"/>
        <line x1="1118" y1="160" x2="1114" y2="176"/>
        <line x1="1134" y1="160" x2="1130" y2="176"/>
      </g>
      <circle cx="1158" cy="168" r="10.5" fill="#CFA454" stroke="${INK_MID}" stroke-width="3"/>
      <line x1="1162" y1="178" x2="1164" y2="202" stroke="#B63A2F" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="1164" cy="204" r="5.5" fill="#CFA454" stroke="${INK_MID}" stroke-width="2.2"/>
      <path d="M 1160 209 C 1154 226, 1153 242, 1156 254 C 1162 256, 1170 256, 1175 253 C 1177 241, 1174 224, 1168 209 Z" fill="#BC3C31" stroke="${INK_MID}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M 838 176 L 856 176 L 856 196 C 856 202, 838 202, 838 196 Z" fill="#82573D" stroke="${INK_MID}" stroke-width="2.6"/>
      <path d="M 1064 176 L 1082 176 L 1082 196 C 1082 202, 1064 202, 1064 196 Z" fill="#82573D" stroke="${INK_MID}" stroke-width="2.6"/>
    </g>`,
    };
  }

  // Default: traditional storyteller folding fan
  return {
    defs: `
  <clipPath id="fan-clip">
    <path d="M 812 152 A 188 188 0 0 1 1108 152 L 1030 222 A 92 92 0 0 0 890 222 Z"/>
  </clipPath>`,
    body: `
    <g id="wall-folding-fan">
      <path d="M 818 160 A 188 188 0 0 1 1114 160 L 966 250 Z" fill="#465060" opacity="0.48"/>
      <g stroke="${INK_MID}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M 956 242 L 806 154 L 814 146 L 962 234 Z" fill="#6D4832"/>
        <path d="M 964 242 L 1114 154 L 1106 146 L 958 234 Z" fill="#6D4832"/>
        <g stroke="#7C563B" stroke-width="4.2">
          <line x1="960" y1="238" x2="862" y2="178"/>
          <line x1="960" y1="238" x2="894" y2="160"/>
          <line x1="960" y1="238" x2="926" y2="150"/>
          <line x1="960" y1="238" x2="960" y2="146"/>
          <line x1="960" y1="238" x2="994" y2="150"/>
          <line x1="960" y1="238" x2="1026" y2="160"/>
          <line x1="960" y1="238" x2="1058" y2="178"/>
        </g>
      </g>
      <path d="M 812 152 A 188 188 0 0 1 1108 152 L 1030 222 A 92 92 0 0 0 890 222 Z" fill="#EAE0C9" stroke="${INK_MID}" stroke-width="3.2" stroke-linejoin="round"/>
      <g clip-path="url(#fan-clip)">
        <path d="M 812 152 A 188 188 0 0 1 1108 152 L 1094 166 A 174 174 0 0 0 826 166 Z" fill="#DDD1B6" opacity="0.7"/>
        <circle cx="1014" cy="134" r="18" fill="#C9614B" opacity="0.78"/>
        <path d="M 820 222 C 858 176, 896 154, 938 176 C 974 146, 1020 156, 1068 186 L 1096 226 L 820 226 Z" fill="#B5AB99" opacity="0.65"/>
        <path d="M 840 224 C 890 186, 944 176, 996 196 C 1032 182, 1064 192, 1090 224 Z" fill="#8E8678" opacity="0.55"/>
        <g stroke="#B8AA90" stroke-width="1.6" opacity="0.75">
          <line x1="960" y1="240" x2="846" y2="128"/>
          <line x1="960" y1="240" x2="882" y2="112"/>
          <line x1="960" y1="240" x2="920" y2="100"/>
          <line x1="960" y1="240" x2="960" y2="96"/>
          <line x1="960" y1="240" x2="1000" y2="100"/>
          <line x1="960" y1="240" x2="1038" y2="112"/>
          <line x1="960" y1="240" x2="1074" y2="128"/>
        </g>
        <rect x="868" y="138" width="9" height="9" rx="1" fill="#B63C30"/>
      </g>
      <path d="M 812 152 A 188 188 0 0 1 1108 152 L 1030 222 A 92 92 0 0 0 890 222 Z" fill="none" stroke="${INK_MID}" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="960" cy="238" r="10" fill="#6D4832" stroke="${INK_MID}" stroke-width="3.0"/>
      <circle cx="960" cy="238" r="4" fill="#CFA454"/>
    </g>`,
  };
}

function buildDeskAccentPropSvg(propType) {
  if (propType === 'none') return '';

  if (propType === 'rubber_duck') {
    return `
    <g id="rubber-duck">
      <path d="M 564 786 C 562 776, 568 770, 578 774 C 584 776, 588 774, 594 770 C 606 764, 632 768, 636 786 C 638 804, 624 814, 600 814 C 574 814, 564 804, 564 786 Z" fill="#E9C056" stroke="${INK_FG}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M 568 796 C 580 808, 616 810, 633 796 C 628 808, 614 812, 598 812 C 580 812, 570 806, 568 796 Z" fill="#C99E38"/>
      <path d="M 582 786 C 594 782, 608 786, 610 796 C 600 802, 586 800, 582 792" fill="#DEC16A" stroke="${INK_FG}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="614" cy="760" r="20" fill="#E9C056" stroke="${INK_FG}" stroke-width="3.6"/>
      <path d="M 631 756 C 642 755, 648 759, 646 765 C 644 770, 634 770, 629 766 Z" fill="#DC7B36" stroke="${INK_FG}" stroke-width="3.0" stroke-linejoin="round"/>
      <circle cx="622" cy="755" r="3.6" fill="#241710"/>
    </g>`;
  }

  if (propType === 'mini_plant') {
    return `
    <g id="desk-mini-plant">
      <path d="M 576 774 L 628 774 L 620 814 L 584 814 Z" fill="#B25A40" stroke="${INK_FG}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="571" y="763" width="62" height="13" rx="3" fill="#C46A4D" stroke="${INK_FG}" stroke-width="3.2"/>
      <path d="M 584 776 L 598 776 L 594 814 L 584 814 Z" fill="#8E432D"/>
      <ellipse cx="602" cy="744" rx="18" ry="22" fill="#5D7D59" stroke="${INK_FG}" stroke-width="3.2"/>
      <ellipse cx="585" cy="752" rx="11" ry="14" transform="rotate(-24 585 752)" fill="#5D7D59" stroke="${INK_FG}" stroke-width="3.0"/>
      <ellipse cx="619" cy="752" rx="11" ry="14" transform="rotate(24 619 752)" fill="#4D6B49" stroke="${INK_FG}" stroke-width="3.0"/>
      <circle cx="602" cy="723" r="5" fill="#E39A54" stroke="${INK_FG}" stroke-width="2.2"/>
    </g>`;
  }

  // Default: vintage wood & brass hourglass
  return `
    <g id="vintage-hourglass">
      <line x1="576" y1="718" x2="576" y2="804" stroke="${INK_FG}" stroke-width="7.5" stroke-linecap="round"/>
      <line x1="576" y1="718" x2="576" y2="804" stroke="#CCA048" stroke-width="3.4" stroke-linecap="round"/>
      <line x1="628" y1="718" x2="628" y2="804" stroke="${INK_FG}" stroke-width="7.5" stroke-linecap="round"/>
      <line x1="628" y1="718" x2="628" y2="804" stroke="#B08434" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M 580 718 L 624 718 C 624 742, 608 754, 605 761 C 608 768, 624 780, 624 804 L 580 804 C 580 780, 596 768, 599 761 C 596 754, 580 742, 580 718 Z"
            fill="#EAEFF4" fill-opacity="0.34" stroke="${INK_FG}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M 585 734 C 596 738, 608 738, 619 734 C 615 748, 606 755, 602 760 C 598 755, 589 748, 585 734 Z" fill="#E3B65B"/>
      <line x1="602" y1="760" x2="602" y2="786" stroke="#E3B65B" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M 582 802 C 586 786, 596 778, 602 778 C 608 778, 618 786, 622 802 Z" fill="#E3B65B"/>
      <path d="M 602 778 C 608 778, 618 786, 622 802 L 602 802 Z" fill="#C7983E"/>
      <path d="M 580 718 L 624 718 C 624 742, 608 754, 605 761 C 608 768, 624 780, 624 804 L 580 804 C 580 780, 596 768, 599 761 C 596 754, 580 742, 580 718 Z"
            fill="none" stroke="${INK_FG}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="568" y="706" width="68" height="13" rx="4" fill="#6F4933" stroke="${INK_FG}" stroke-width="3.4"/>
      <rect x="568" y="713" width="68" height="6" rx="2" fill="#523524"/>
      <rect x="568" y="706" width="68" height="13" rx="4" fill="none" stroke="${INK_FG}" stroke-width="3.4"/>
      <rect x="568" y="803" width="68" height="13" rx="4" fill="#6F4933" stroke="${INK_FG}" stroke-width="3.4"/>
      <rect x="568" y="810" width="68" height="6" rx="2" fill="#523524"/>
      <rect x="568" y="803" width="68" height="13" rx="4" fill="none" stroke="${INK_FG}" stroke-width="3.4"/>
    </g>`;
}

async function compileHostStudio(roomSpecPath, roomOutDir, charSpecData, charDir) {
  const cfg = JSON.parse(fs.readFileSync(roomSpecPath, 'utf8'));
  const slug = cfg.slug;
  if (!slug) throw new Error(`Room spec missing "slug": ${roomSpecPath}`);

  const p = cfg.studioProps || {};
  const wallTop = p.wallTop || '#586375';
  const wallMid = p.wallMid || '#657183';
  const wallBottom = p.wallBottom || '#5D6879';
  const wainscot = p.wainscot || '#525D6E';
  const deskWood = p.deskWood || '#755038';
  const deskLip = p.deskLip || '#503525';
  const deskPanel = p.deskPanel || '#624330';
  const mugBand = p.mugBandColor || charSpecData?.palette?.robe || '#A84638';
  const centerWallProp = p.centerWallProp || 'folding_fan';
  const deskAccentProp = p.deskAccentProp || 'hourglass';

  const wallDefs = `
  <linearGradient id="wall-grad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="${wallTop}"/>
    <stop offset="68%" stop-color="${wallMid}"/>
    <stop offset="100%" stop-color="${wallBottom}"/>
  </linearGradient>
  <radialGradient id="wall-warm-bounce" cx="22%" cy="62%" r="28%">
    <stop offset="0%" stop-color="#C89B62" stop-opacity="0.22"/>
    <stop offset="100%" stop-color="#C89B62" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="wall-moon-wash" cx="84%" cy="22%" r="24%">
    <stop offset="0%" stop-color="#7F98B6" stop-opacity="0.16"/>
    <stop offset="100%" stop-color="#7F98B6" stop-opacity="0"/>
  </radialGradient>`;

  const wallBody = `
  <g id="layer-wall">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#wall-grad)"/>
    <rect x="0" y="618" width="${W}" height="140" fill="${wainscot}"/>
    <g stroke="#465060" stroke-width="2.2" fill="none" opacity="0.85">
      <rect x="44" y="640" width="380" height="106" rx="3"/>
      <rect x="454" y="640" width="310" height="106" rx="3"/>
      <rect x="1156" y="640" width="310" height="106" rx="3"/>
      <rect x="1496" y="640" width="380" height="106" rx="3"/>
    </g>
    <rect x="0" y="608" width="${W}" height="14" fill="#495464"/>
    <line x1="0" y1="609" x2="${W}" y2="609" stroke="#768396" stroke-width="2.2"/>
    <line x1="0" y1="622" x2="${W}" y2="622" stroke="#3D4655" stroke-width="2.6"/>
    <rect x="0" y="0" width="${W}" height="760" fill="url(#wall-warm-bounce)"/>
    <rect x="0" y="0" width="${W}" height="760" fill="url(#wall-moon-wash)"/>
  </g>`;

  const centerProp = buildCenterWallPropSvg(centerWallProp);

  const wallPropsDefs = `
  <linearGradient id="night-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#27354A"/>
    <stop offset="100%" stop-color="#3C506B"/>
  </linearGradient>
  ${centerProp.defs}
  <clipPath id="window-clip">
    <rect x="1376" y="84" width="452" height="316" rx="2"/>
  </clipPath>
  <clipPath id="scroll-clip">
    <rect x="1668" y="478" width="158" height="108"/>
  </clipPath>`;

  const wallPropsBody = `
  <g id="layer-wall-props">
    ${p.showBookshelf === false ? '' : `
    <g id="bookshelf">
      <rect x="74" y="76" width="404" height="314" rx="4" fill="#465060" opacity="0.55"/>
      <rect x="64" y="64" width="404" height="314" rx="4" fill="#6F4A34" stroke="${INK_MID}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="82" y="82" width="368" height="132" fill="#4E3424" stroke="${INK_MID}" stroke-width="2.4"/>
      <rect x="82" y="232" width="368" height="128" fill="#4E3424" stroke="${INK_MID}" stroke-width="2.4"/>
      <rect x="82" y="214" width="368" height="18" fill="#7D553C" stroke="${INK_MID}" stroke-width="2.8"/>
      <g stroke="${INK_MID}" stroke-width="2.6" stroke-linejoin="round">
        <rect x="92" y="106" width="28" height="108" rx="2" fill="#9A463A"/>
        <rect x="120" y="114" width="24" height="100" rx="2" fill="#5D7263"/>
        <rect x="144" y="98" width="30" height="116" rx="2" fill="#C49B54"/>
        <rect x="174" y="112" width="24" height="102" rx="2" fill="#4D5F75"/>
        <rect x="198" y="120" width="22" height="94" rx="2" fill="#DFD4BE"/>
        <path d="M 224 214 L 246 116 L 270 121 L 248 214 Z" fill="#8B5642"/>
        <line x1="96" y1="126" x2="116" y2="126" stroke="#D9B477" stroke-width="2.2"/>
        <line x1="148" y1="118" x2="170" y2="118" stroke="#6E4E24" stroke-width="2.2"/>
        <line x1="178" y1="132" x2="194" y2="132" stroke="#C7D2DE" stroke-width="2"/>
      </g>
      <g id="shelf-plant">
        <path d="M 358 176 L 414 176 L 406 214 L 366 214 Z" fill="#B25A40" stroke="${INK_MID}" stroke-width="2.8" stroke-linejoin="round"/>
        <rect x="353" y="166" width="66" height="13" rx="3" fill="#C46A4D" stroke="${INK_MID}" stroke-width="2.8"/>
        <path d="M 366 179 L 380 179 L 376 214 L 366 214 Z" fill="#8E432D"/>
        <path d="M 384 166 C 362 162, 350 144, 358 130 C 363 122, 372 121, 377 126 C 378 113, 395 109, 405 119 C 416 116, 428 128, 424 142 C 422 155, 408 165, 392 166 Z" fill="#5D7D59" stroke="${INK_MID}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M 360 142 C 365 156, 378 164, 392 164 C 379 156, 374 144, 377 132 C 366 131, 359 136, 360 142 Z" fill="#435E40"/>
        <path d="M 378 144 C 386 134, 398 132, 408 138" fill="none" stroke="#435E40" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 412 168 C 425 175, 430 190, 423 203 C 415 197, 412 183, 412 168 Z" fill="#5D7D59" stroke="${INK_MID}" stroke-width="2.4"/>
        <path d="M 358 168 C 349 175, 348 187, 354 195 C 360 190, 361 178, 358 168 Z" fill="#5D7D59" stroke="${INK_MID}" stroke-width="2.4"/>
      </g>
      <g stroke="${INK_MID}" stroke-width="2.6" stroke-linejoin="round">
        <rect x="92" y="254" width="26" height="106" rx="2" fill="#4D6076"/>
        <rect x="118" y="262" width="24" height="98" rx="2" fill="#A64B3E"/>
        <rect x="142" y="250" width="28" height="110" rx="2" fill="#637866"/>
        <rect x="170" y="268" width="22" height="92" rx="2" fill="#D5C8B0"/>
        <rect x="192" y="258" width="26" height="102" rx="2" fill="#B5894A"/>
        <rect x="242" y="334" width="136" height="26" rx="3" fill="#8E4237"/>
        <rect x="252" y="310" width="124" height="24" rx="3" fill="#506578"/>
        <rect x="262" y="288" width="108" height="22" rx="3" fill="#C49D58"/>
        <path d="M 398 318 C 388 326, 388 352, 400 360 L 424 360 C 436 352, 436 326, 426 318 L 422 308 L 402 308 Z" fill="#7D9699"/>
        <rect x="400" y="302" width="24" height="7" rx="2" fill="#637B7E"/>
      </g>
    </g>`}

    ${p.showPinboard === false ? '' : `
    <g id="pinboard">
      <rect x="72" y="423" width="200" height="138" rx="4" fill="#465060" opacity="0.5"/>
      <rect x="64" y="414" width="200" height="138" rx="4" fill="#6C4832" stroke="${INK_MID}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="76" y="426" width="176" height="114" rx="2" fill="#B48B62" stroke="${INK_MID}" stroke-width="2.4"/>
      <path d="M 76 426 L 252 426 L 252 436 L 86 436 L 86 540 L 76 540 Z" fill="#9A724C" opacity="0.65"/>
      <g transform="rotate(-4 122 474)">
        <rect x="96" y="444" width="52" height="52" rx="2" fill="#E8DBC0" stroke="${INK_MID}" stroke-width="2.2"/>
        <circle cx="122" cy="451" r="4.2" fill="#BE3E32" stroke="${INK_MID}" stroke-width="1.8"/>
      </g>
      <g transform="rotate(3 190 472)">
        <rect x="162" y="442" width="56" height="48" rx="2" fill="#E2C78E" stroke="${INK_MID}" stroke-width="2.2"/>
        <circle cx="190" cy="449" r="4.2" fill="#4D6682" stroke="${INK_MID}" stroke-width="1.8"/>
      </g>
      <g transform="rotate(-2 154 514)">
        <rect x="122" y="490" width="62" height="40" rx="2" fill="#DCE2E8" stroke="${INK_MID}" stroke-width="2.2"/>
        <circle cx="153" cy="496" r="4.0" fill="#BE3E32" stroke="${INK_MID}" stroke-width="1.8"/>
      </g>
    </g>`}

    ${p.showClock === false ? '' : `
    <g id="wall-clock">
      <circle cx="608" cy="186" r="74" fill="#465060" opacity="0.5"/>
      <circle cx="602" cy="178" r="74" fill="#6D4832" stroke="${INK_MID}" stroke-width="3.4"/>
      <circle cx="602" cy="178" r="61" fill="#E4DAC4" stroke="${INK_MID}" stroke-width="2.6"/>
      <path d="M 544 176 A 59 59 0 0 1 660 176 A 62 52 0 0 0 544 176 Z" fill="#C9BEA7"/>
      <g stroke="${INK_MID}" stroke-linecap="round">
        <line x1="602" y1="126" x2="602" y2="137" stroke-width="3.2"/>
        <line x1="602" y1="219" x2="602" y2="230" stroke-width="3.2"/>
        <line x1="550" y1="178" x2="561" y2="178" stroke-width="3.2"/>
        <line x1="643" y1="178" x2="654" y2="178" stroke-width="3.2"/>
        <line x1="628" y1="133" x2="624" y2="140" stroke-width="2.2"/>
        <line x1="647" y1="152" x2="640" y2="156" stroke-width="2.2"/>
        <line x1="647" y1="204" x2="640" y2="200" stroke-width="2.2"/>
        <line x1="628" y1="223" x2="624" y2="216" stroke-width="2.2"/>
        <line x1="576" y1="223" x2="580" y2="216" stroke-width="2.2"/>
        <line x1="557" y1="204" x2="564" y2="200" stroke-width="2.2"/>
        <line x1="557" y1="152" x2="564" y2="156" stroke-width="2.2"/>
        <line x1="576" y1="133" x2="580" y2="140" stroke-width="2.2"/>
      </g>
      <line x1="602" y1="178" x2="574" y2="162" stroke="${INK_FG}" stroke-width="4.4" stroke-linecap="round"/>
      <line x1="602" y1="178" x2="634" y2="152" stroke="${INK_FG}" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="602" cy="178" r="5.5" fill="${mugBand}" stroke="${INK_MID}" stroke-width="2.2"/>
    </g>`}

    ${centerProp.body}

    ${p.showNightWindow === false ? '' : `
    <g id="night-window">
      <rect x="1366" y="76" width="492" height="348" rx="4" fill="#465060" opacity="0.52"/>
      <rect x="1356" y="64" width="492" height="348" rx="4" fill="#64422E" stroke="${INK_MID}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="1376" y="84" width="452" height="316" rx="2" fill="url(#night-sky)" stroke="${INK_MID}" stroke-width="2.6"/>
      <g clip-path="url(#window-clip)">
        <circle cx="1748" cy="144" r="22" fill="#F3DE96"/>
        <circle cx="1738" cy="138" r="19" fill="#2E3E56"/>
        <g fill="#EAE2C6">
          <circle cx="1430" cy="126" r="2.6" opacity="0.8"/>
          <circle cx="1496" cy="154" r="2.0" opacity="0.65"/>
          <circle cx="1552" cy="116" r="2.8" opacity="0.85"/>
          <circle cx="1618" cy="148" r="2.2" opacity="0.7"/>
          <circle cx="1668" cy="118" r="2.4" opacity="0.75"/>
          <circle cx="1792" cy="184" r="2.2" opacity="0.6"/>
          <circle cx="1454" cy="188" r="2.0" opacity="0.55"/>
          <circle cx="1696" cy="186" r="2.1" opacity="0.65"/>
        </g>
        <path d="M 1372 404 L 1372 320 L 1418 320 L 1418 286 L 1476 286 L 1476 334 L 1528 334 L 1528 270 L 1594 270 L 1594 316 L 1656 316 L 1656 262 L 1724 262 L 1724 312 L 1776 312 L 1776 282 L 1834 282 L 1834 404 Z" fill="#2F3F56"/>
        <path d="M 1372 404 L 1372 344 L 1440 344 L 1440 310 L 1502 310 L 1502 350 L 1564 350 L 1564 298 L 1630 298 L 1630 338 L 1692 338 L 1692 292 L 1756 292 L 1756 334 L 1834 334 L 1834 404 Z" fill="#212B3B"/>
        <g fill="#F2CF78">
          <rect x="1392" y="358" width="8" height="10" rx="1"/>
          <rect x="1412" y="358" width="8" height="10" rx="1"/>
          <rect x="1456" y="324" width="8" height="10" rx="1"/>
          <rect x="1474" y="324" width="8" height="10" rx="1"/>
          <rect x="1456" y="344" width="8" height="10" rx="1"/>
          <rect x="1578" y="314" width="8" height="10" rx="1"/>
          <rect x="1598" y="314" width="8" height="10" rx="1"/>
          <rect x="1598" y="334" width="8" height="10" rx="1"/>
          <rect x="1578" y="354" width="8" height="10" rx="1"/>
          <rect x="1648" y="354" width="8" height="10" rx="1"/>
          <rect x="1708" y="308" width="8" height="10" rx="1"/>
          <rect x="1728" y="308" width="8" height="10" rx="1"/>
          <rect x="1708" y="330" width="8" height="10" rx="1"/>
          <rect x="1728" y="352" width="8" height="10" rx="1"/>
          <rect x="1778" y="350" width="8" height="10" rx="1"/>
          <rect x="1798" y="350" width="8" height="10" rx="1"/>
        </g>
        <path d="M 1372 84 L 1832 84 L 1832 108 C 1760 118, 1690 104, 1602 112 C 1514 118, 1440 104, 1372 110 Z" fill="#4E5B6E" stroke="${INK_MID}" stroke-width="2.4"/>
      </g>
      <rect x="1596" y="84" width="12" height="316" fill="#5D3D2A" stroke="${INK_MID}" stroke-width="2.4"/>
      <rect x="1376" y="242" width="452" height="11" fill="#5D3D2A" stroke="${INK_MID}" stroke-width="2.4"/>
      <rect x="1340" y="400" width="524" height="22" rx="4" fill="#775038" stroke="${INK_MID}" stroke-width="3.2"/>
      <rect x="1340" y="413" width="524" height="9" rx="2" fill="#563826"/>
      <g id="sill-cactus">
        <path d="M 1768 370 L 1806 370 L 1800 400 L 1774 400 Z" fill="#B25A40" stroke="${INK_MID}" stroke-width="2.6" stroke-linejoin="round"/>
        <ellipse cx="1787" cy="354" rx="14" ry="18" fill="#5E7E58" stroke="${INK_MID}" stroke-width="2.6"/>
        <circle cx="1799" cy="358" r="7" fill="#5E7E58" stroke="${INK_MID}" stroke-width="2.4"/>
        <circle cx="1787" cy="336" r="4" fill="#E39A54"/>
      </g>
    </g>`}

    ${p.showMountainFrame === false ? '' : `
    <g id="mountain-frame">
      <rect x="1663" y="474" width="182" height="132" rx="3" fill="#465060" opacity="0.5"/>
      <rect x="1656" y="466" width="182" height="132" rx="3" fill="#64422E" stroke="${INK_MID}" stroke-width="3.2"/>
      <rect x="1668" y="478" width="158" height="108" fill="#E5D9C0" stroke="${INK_MID}" stroke-width="2.2"/>
      <g clip-path="url(#scroll-clip)">
        <circle cx="1788" cy="510" r="14" fill="#D98B68" opacity="0.65"/>
        <path d="M 1664 586 L 1708 524 L 1752 562 L 1794 516 L 1832 586 Z" fill="#AEA494"/>
        <path d="M 1664 586 L 1726 544 L 1772 572 L 1832 550 L 1832 586 Z" fill="#857E74"/>
        <rect x="1682" y="492" width="11" height="11" rx="1" fill="#B53C30"/>
      </g>
    </g>`}
  </g>`;

  const deskDefs = `
  <radialGradient id="desk-lamp-pool" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#EBB45F" stop-opacity="0.72"/>
    <stop offset="72%" stop-color="#D99848" stop-opacity="0.34"/>
    <stop offset="100%" stop-color="#D99848" stop-opacity="0"/>
  </radialGradient>`;

  const deskBody = `
  <g id="layer-desk-fg">
    <rect x="-4" y="753" width="${W + 8}" height="109" fill="${deskWood}" stroke="${INK_FG}" stroke-width="4.2"/>
    <ellipse cx="468" cy="806" rx="260" ry="44" fill="url(#desk-lamp-pool)"/>
    <g stroke="#5A3B28" stroke-width="2.1" stroke-linecap="round" fill="none" opacity="0.65">
      <path d="M 78 784 C 240 779, 410 788, 590 783"/>
      <path d="M 760 778 C 910 784, 1080 776, 1210 782"/>
      <path d="M 690 834 C 890 828, 1090 838, 1280 832"/>
      <path d="M 1520 780 C 1640 785, 1760 778, 1880 783"/>
      <path d="M 140 838 C 320 834, 490 842, 640 836"/>
    </g>
    <rect x="-4" y="862" width="${W + 8}" height="38" fill="${deskLip}" stroke="${INK_FG}" stroke-width="4.2"/>
    <line x1="0" y1="866" x2="${W}" y2="866" stroke="#8C6449" stroke-width="2.4" opacity="0.55"/>
    <rect x="-4" y="900" width="${W + 8}" height="184" fill="${deskPanel}" stroke="${INK_FG}" stroke-width="4.2"/>
    <rect x="0" y="902" width="${W}" height="22" fill="#412B1E" opacity="0.65"/>
    <line x1="480" y1="902" x2="480" y2="1080" stroke="#4A3122" stroke-width="3.0"/>
    <line x1="1440" y1="902" x2="1440" y2="1080" stroke="#4A3122" stroke-width="3.0"/>

    <ellipse cx="212" cy="816" rx="88" ry="16" fill="#4E3322" opacity="0.55"/>
    <ellipse cx="472" cy="816" rx="54" ry="12" fill="#4E3322" opacity="0.5"/>
    ${deskAccentProp === 'none' ? '' : `<ellipse cx="602" cy="818" rx="44" ry="10" fill="#4E3322" opacity="0.48"/>`}
    <path d="M 1244 824 L 1388 844 L 1646 822 L 1546 792 Z" fill="#4E3322" opacity="0.52"/>
    ${p.showRightBooks === false ? '' : `<rect x="1696" y="810" width="174" height="18" rx="6" fill="#4E3322" opacity="0.52"/>`}

    <g id="desk-lamp">
      <ellipse cx="206" cy="806" rx="76" ry="18" fill="#A17021" stroke="${INK_FG}" stroke-width="4.0"/>
      <ellipse cx="206" cy="798" rx="68" ry="15" fill="#C99232" stroke="${INK_FG}" stroke-width="3.6"/>
      <rect x="188" y="782" width="36" height="16" rx="6" fill="#B57E26" stroke="${INK_FG}" stroke-width="3.4"/>
      <line x1="196" y1="784" x2="128" y2="632" stroke="${INK_FG}" stroke-width="13" stroke-linecap="round"/>
      <line x1="196" y1="784" x2="128" y2="632" stroke="#C99232" stroke-width="6.5" stroke-linecap="round"/>
      <line x1="214" y1="784" x2="146" y2="632" stroke="${INK_FG}" stroke-width="11" stroke-linecap="round"/>
      <line x1="214" y1="784" x2="146" y2="632" stroke="#A67422" stroke-width="5" stroke-linecap="round"/>
      <line x1="136" y1="632" x2="294" y2="496" stroke="${INK_FG}" stroke-width="13" stroke-linecap="round"/>
      <line x1="136" y1="632" x2="294" y2="496" stroke="#C99232" stroke-width="6.5" stroke-linecap="round"/>
      <line x1="148" y1="642" x2="306" y2="506" stroke="${INK_FG}" stroke-width="11" stroke-linecap="round"/>
      <line x1="148" y1="642" x2="306" y2="506" stroke="#A67422" stroke-width="5" stroke-linecap="round"/>
      <circle cx="136" cy="634" r="15" fill="#B88128" stroke="${INK_FG}" stroke-width="3.8"/>
      <circle cx="136" cy="634" r="5" fill="#6D4B18"/>
      <circle cx="298" cy="500" r="13" fill="#B88128" stroke="${INK_FG}" stroke-width="3.6"/>
      <ellipse cx="366" cy="566" rx="22" ry="18" transform="rotate(-38 366 566)" fill="#F5DE95" stroke="${INK_FG}" stroke-width="3.2"/>
      <g transform="rotate(-38 340 532)">
        <rect x="314" y="458" width="52" height="36" rx="8" fill="#B57E26" stroke="${INK_FG}" stroke-width="3.8"/>
        <path d="M 310 492 L 370 492 L 404 568 C 362 582, 318 582, 276 568 Z" fill="#CD9634" stroke="${INK_FG}" stroke-width="4.0" stroke-linejoin="round"/>
        <path d="M 310 492 L 336 492 L 324 574 C 304 574, 290 572, 276 568 Z" fill="#A67320"/>
        <path d="M 310 492 L 370 492 L 404 568 C 362 582, 318 582, 276 568 Z" fill="none" stroke="${INK_FG}" stroke-width="4.0" stroke-linejoin="round"/>
      </g>
    </g>

    <g id="coffee-mug">
      <ellipse cx="468" cy="810" rx="52" ry="11" fill="#8C6244" stroke="${INK_FG}" stroke-width="3.2"/>
      <path d="M 430 732 C 402 732, 402 786, 430 786" fill="none" stroke="${INK_FG}" stroke-width="15" stroke-linecap="round"/>
      <path d="M 430 732 C 402 732, 402 786, 430 786" fill="none" stroke="#DDD1BA" stroke-width="8" stroke-linecap="round"/>
      <path d="M 426 710 L 510 710 L 510 796 C 510 808, 426 808, 426 796 Z" fill="#E8DEC7" stroke="${INK_FG}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M 428 748 L 508 748 L 508 770 L 428 770 Z" fill="${mugBand}"/>
      <path d="M 484 712 L 508 712 L 508 796 C 508 803, 496 806, 484 806 Z" fill="#C9BC9F" opacity="0.55"/>
      <path d="M 426 710 L 510 710 L 510 796 C 510 808, 426 808, 426 796 Z" fill="none" stroke="${INK_FG}" stroke-width="3.8" stroke-linejoin="round"/>
      <ellipse cx="468" cy="710" rx="42" ry="9.5" fill="#F0E7D4" stroke="${INK_FG}" stroke-width="3.4"/>
      <ellipse cx="468" cy="712" rx="34" ry="5.5" fill="#8C593A"/>
    </g>

    ${buildDeskAccentPropSvg(deskAccentProp)}

    <g id="laptop">
      <path d="M 1244 800 L 1384 776 L 1632 802 L 1384 824 Z" fill="#C4CDD6" stroke="${INK_FG}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M 1244 800 L 1384 824 L 1384 834 L 1244 810 Z" fill="#95A1AD" stroke="${INK_FG}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M 1384 824 L 1632 802 L 1632 812 L 1384 834 Z" fill="#7D8996" stroke="${INK_FG}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M 1296 798 L 1396 783 L 1466 792 L 1366 809 Z" fill="#8C97A3"/>
      <path d="M 1382 820 L 1432 596 C 1434 586, 1442 581, 1452 580 L 1646 572 C 1656 572, 1662 578, 1660 588 L 1612 806 Z" fill="#CFD7E0" stroke="${INK_FG}" stroke-width="4.0" stroke-linejoin="round"/>
      <path d="M 1638 574 L 1656 574 L 1610 804 L 1384 818 L 1388 806 L 1596 792 Z" fill="#A5B1BD"/>
      <path d="M 1382 820 L 1432 596 C 1434 586, 1442 581, 1452 580 L 1646 572 C 1656 572, 1662 578, 1660 588 L 1612 806 Z" fill="none" stroke="${INK_FG}" stroke-width="4.0" stroke-linejoin="round"/>
      <circle cx="1526" cy="692" r="14" fill="#B5C0CB" stroke="#8C98A6" stroke-width="2.2"/>
    </g>

    ${p.showRightBooks === false ? '' : `
    <g id="desk-books-right">
      <path d="M 1696 782 L 1864 782 L 1872 814 L 1696 814 Z" fill="#964237" stroke="${INK_FG}" stroke-width="3.6" stroke-linejoin="round"/>
      <rect x="1704" y="789" width="154" height="17" fill="#E6DAC2" stroke="${INK_MID}" stroke-width="2.2"/>
      <path d="M 1706 752 L 1854 752 L 1862 782 L 1706 782 Z" fill="#526B5F" stroke="${INK_FG}" stroke-width="3.6" stroke-linejoin="round"/>
      <rect x="1714" y="758" width="136" height="16" fill="#E6DAC2" stroke="${INK_MID}" stroke-width="2.2"/>
      <g id="pen-cup">
        <line x1="1768" y1="692" x2="1760" y2="652" stroke="${INK_FG}" stroke-width="9" stroke-linecap="round"/>
        <line x1="1768" y1="692" x2="1760" y2="652" stroke="#D5A64A" stroke-width="4" stroke-linecap="round"/>
        <line x1="1792" y1="694" x2="1804" y2="658" stroke="${INK_FG}" stroke-width="9" stroke-linecap="round"/>
        <line x1="1792" y1="694" x2="1804" y2="658" stroke="${mugBand}" stroke-width="4" stroke-linecap="round"/>
        <line x1="1780" y1="694" x2="1782" y2="660" stroke="${INK_FG}" stroke-width="8" stroke-linecap="round"/>
        <line x1="1780" y1="694" x2="1782" y2="660" stroke="#7A94A8" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M 1752 692 L 1812 692 L 1806 752 L 1758 752 Z" fill="#4C5866" stroke="${INK_FG}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M 1790 694 L 1810 694 L 1805 750 L 1788 750 Z" fill="#3B4552"/>
        <path d="M 1752 692 L 1812 692 L 1806 752 L 1758 752 Z" fill="none" stroke="${INK_FG}" stroke-width="3.4" stroke-linejoin="round"/>
        <ellipse cx="1782" cy="692" rx="30" ry="6.5" fill="#637182" stroke="${INK_FG}" stroke-width="3.0"/>
      </g>
    </g>`}
  </g>`;

  const sceneDir = path.join(roomOutDir, slug);
  const tmpRawPlate = path.join(os.tmpdir(), `storyteller-raw-${slug}-${Date.now()}.png`);
  const trueDeskPath = path.join(sceneDir, 'layers', '04_fg_frame_or_desk.png');

  renderToPng(
    wrapSvg(wallBody, wallDefs),
    path.join(sceneDir, 'layers', '00_sky_backdrop.png'),
    path.join(sceneDir, 'svg', '00_sky_backdrop.svg')
  );
  renderToPng(
    wrapSvg(wallPropsBody, wallPropsDefs),
    path.join(sceneDir, 'layers', '02_midground_arch.png'),
    path.join(sceneDir, 'svg', '02_midground_arch.svg')
  );
  renderToPng(
    wrapSvg(`${wallBody}\n${wallPropsBody}\n${deskBody}`, `${wallDefs}\n${wallPropsDefs}\n${deskDefs}`),
    tmpRawPlate,
    path.join(sceneDir, 'svg', '00_full_base_plate.svg')
  );

  // Run official luminance-clamping & VFX background builder
  execFileSync(
    process.execPath,
    [path.join(BG_SKILL_SCRIPTS, 'build-background.mjs'), '--spec', roomSpecPath, '--raw-plate', tmpRawPlate, '--out', roomOutDir],
    { stdio: 'inherit' }
  );

  // Replace flat rectangle desk slice with true alpha-cut foreground desk + desk props, luminance-clamped
  renderToPng(wrapSvg(deskBody, deskDefs), trueDeskPath, path.join(sceneDir, 'svg', '04_fg_frame_or_desk.svg'));
  await clampAlphaLayerPng(trueDeskPath);
  if (fs.existsSync(tmpRawPlate)) fs.unlinkSync(tmpRawPlate);

  // Verify room & generate 50% Host-behind-desk QC sheet
  const verifyArgs = [path.join(BG_SKILL_SCRIPTS, 'verify-background.mjs'), '--dir', sceneDir];
  if (charDir && fs.existsSync(charDir)) {
    verifyArgs.push('--left-char', charDir);
  }
  execFileSync(process.execPath, verifyArgs, { stdio: 'inherit' });
}

async function main() {
  const args = parseArgs(process.argv);
  let charSpecData = null;
  let charDir = null;

  if (args.charSpec) {
    if (!fs.existsSync(args.charSpec)) throw new Error(`Character spec not found: ${args.charSpec}`);
    charSpecData = JSON.parse(fs.readFileSync(args.charSpec, 'utf8'));
    charDir = path.join(args.charOut, charSpecData.slug);
    execFileSync(
      process.execPath,
      [path.join(CHAR_SKILL_SCRIPTS, 'render-character.js'), '--spec', args.charSpec, '--out', args.charOut],
      { stdio: 'inherit' }
    );
    execFileSync(process.execPath, [path.join(CHAR_SKILL_SCRIPTS, 'verify-rig.mjs'), '--dir', charDir], {
      stdio: 'inherit',
    });
  }

  if (args.roomSpec) {
    if (!fs.existsSync(args.roomSpec)) throw new Error(`Room spec not found: ${args.roomSpec}`);
    await compileHostStudio(args.roomSpec, args.roomOut, charSpecData, charDir);
  }

  console.log('[OK] Storyteller bundle build & QC complete.');
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
