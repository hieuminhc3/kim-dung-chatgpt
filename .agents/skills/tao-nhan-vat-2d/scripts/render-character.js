#!/usr/bin/env node
/**
 * Modular 2D Chibi Character Compiler (SVG -> Lossless RGBA PNGs + Metadata)
 * Enforces all rules from quy-tac-ve-nhan-vat.md:
 *  - 100% 3/4 right-facing orientation
 *  - Armless torso + floating hands on action
 *  - 6 mandatory expressions (neutral, happy, sad, angry, surprised, fearful) + blink + talk_half
 *  - Shared 512x640 (@1080p) transparent Artboard + 360x420 Circular Portrait
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function loadResvg() {
  try {
    return require('@resvg/resvg-js').Resvg;
  } catch (_) {
    console.log('Installing @resvg/resvg-js in skill scripts directory...');
    execSync('npm install --no-audit --no-fund', { cwd: __dirname, stdio: 'inherit' });
    return require('@resvg/resvg-js').Resvg;
  }
}

const Resvg = loadResvg();

const STROKE_OUTER_WUXIA = '#3E1D10'; // Cấp 1: 6.0px @ 1080p
const STROKE_OUTER_MODERN = '#120B0A'; // Cấp 1B: 6.8px @ 1080p
const STROKE_INNER = '#4D2719'; // Cấp 2: 3.6px @ 1080p
const STROKE_DETAIL = '#552821'; // Cấp 3: 2.4px @ 1080p

function parseArgs(argv) {
  const out = { spec: null, outDir: path.resolve(process.cwd(), 'nhan-vat') };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--spec' && argv[i + 1]) out.spec = path.resolve(process.cwd(), argv[++i]);
    else if (argv[i] === '--out' && argv[i + 1]) out.outDir = path.resolve(process.cwd(), argv[++i]);
  }
  if (!out.spec || !fs.existsSync(out.spec)) {
    console.error('Usage: node render-character.js --spec <path/to/character.spec.json> [--out <output-root>]');
    process.exit(1);
  }
  return out;
}

function wrapSvg(body, defs = '', w = 512, h = 640) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <filter id="blur-blush" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
    <filter id="blur-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    ${defs}
  </defs>
  ${body}
</svg>`;
}

function stripInner(svgStr) {
  return svgStr.replace(/^[\s\S]*?<\/defs>/, '').replace(/<\/svg>\s*$/, '');
}

function renderSvgToPng(svgStr, outPngPath, outSvgPath = null) {
  fs.mkdirSync(path.dirname(outPngPath), { recursive: true });
  if (outSvgPath) {
    fs.mkdirSync(path.dirname(outSvgPath), { recursive: true });
    fs.writeFileSync(outSvgPath, svgStr, 'utf8');
  }
  const resvg = new Resvg(svgStr, {
    fitTo: { mode: 'original' },
    background: 'rgba(0,0,0,0)',
  });
  fs.writeFileSync(outPngPath, resvg.render().asPng());
}

function getGeometry(archetype, bald) {
  const isPetite = archetype === 'female' || archetype === 'youth';
  const isAngular = archetype === 'angular_mature';
  const strokeOuter = archetype === 'modern_host' ? STROKE_OUTER_MODERN : STROKE_OUTER_WUXIA;
  const strokeW = archetype === 'modern_host' ? 6.6 : 6.0;

  if (isPetite) {
    return {
      isPetite: true,
      isAngular: false,
      strokeOuter,
      strokeW,
      headPercent: 61.5,
      torsoPercent: 38.5,
      eyeL: [258, 312],
      eyeR: [332, 314],
      noseY: 315,
      mouthPos: [294, 360],
      blushPts: [[238, 336, 24, 13], [304, 329, 10, 12], [350, 336, 14, 12]],
      handPivot: [390, 456],
      sweatPos: [210, 258],
      veinPos: [198, 228],
      portraitOffset: [-48, -86, 0.87],
      headPathD: `${bald ? 'M 192 223 C 207 186, 239 170, 273 174 C 320 176, 355 212, 357 254 C 358 272, 355 287, 354 300' : 'M 198 202 C 242 186, 324 194, 349 234 C 359 252, 355 282, 354 300'} C 354 316, 364 332, 359 352 C 353 378, 322 398, 282 398 C 238 398, 200 380, 184 352 C 164 354, 150 338, 151 318 C 152 298, 166 290, 182 296 ${bald ? 'C 178 270, 181 247, 192 223' : 'C 180 262, 185 218, 198 202'} Z`,
      earHookD: `M 162 311 C 171 309, 175 318, 171 331`,
      jawShadowD: `M 182 346 C 204 382, 246 398, 288 398 C 238 400, 196 384, 178 352 Z`,
      earBox: [148, 292, 42, 64],
      torsoD: `M 192 396 C 224 388, 286 388, 314 397 C 326 404, 334 438, 340 485 L 346 544 C 316 564, 196 564, 166 544 L 174 485 C 180 438, 184 404, 192 396 Z`,
      torsoTopY: 390,
      beltY: 492,
      shadowY: 562,
    };
  }

  if (isAngular) {
    return {
      isPetite: false,
      isAngular: true,
      strokeOuter,
      strokeW,
      headPercent: 58.0,
      torsoPercent: 42.0,
      eyeL: [258, 292],
      eyeR: [328, 294],
      noseY: 294,
      mouthPos: [294, 348],
      blushPts: [[303, 312, 12, 12]],
      handPivot: [388, 446],
      sweatPos: [212, 238],
      veinPos: [200, 206],
      portraitOffset: [-74, -116, 0.98],
      headPathD: `${bald ? 'M 202 214 C 215 176, 246 160, 279 165 C 320 168, 350 201, 350 244 C 350 267, 347 283, 346 302' : 'M 206 182 C 248 168, 322 176, 344 218 C 352 242, 348 274, 346 302'} C 344 334, 326 382, 288 384 C 248 386, 212 362, 196 332 C 176 334, 162 318, 163 298 C 164 278, 178 270, 194 277 ${bald ? 'C 190 254, 194 232, 202 214' : 'C 192 242, 196 198, 206 182'} Z`,
      earHookD: `M 174 292 C 183 290, 187 299, 183 314`,
      jawShadowD: `M 194 328 C 214 366, 252 384, 292 384 C 246 386, 206 368, 190 334 Z`,
      earBox: [160, 274, 40, 64],
      torsoD: `M 192 380 C 224 372, 288 372, 316 382 C 328 388, 336 420, 342 470 L 348 546 C 316 566, 196 566, 164 546 L 171 470 C 176 420, 184 388, 192 380 Z`,
      torsoTopY: 374,
      beltY: 480,
      shadowY: 564,
    };
  }

  // Standard male / elder / monk / modern_host
  return {
    isPetite: false,
    isAngular: false,
    strokeOuter,
    strokeW,
    headPercent: 55.4,
    torsoPercent: 44.6,
    eyeL: [258, 295],
    eyeR: [336, 297],
    noseY: 296,
    mouthPos: [296, 346],
    blushPts: [[236, 321, 24, 14], [307, 313, 12, 13], [355, 321, 15, 13]],
    handPivot: [392, 444],
    sweatPos: [208, 240],
    veinPos: [194, 206],
    portraitOffset: [-72, -110, 0.96],
    headPathD: `${bald ? 'M 191 220 C 206 182, 238 165, 272 169 C 321 171, 359 207, 361 251 C 362 267, 360 282, 359 294' : 'M 196 188 C 242 172, 328 180, 354 224 C 364 244, 360 274, 359 294'} C 359 310, 370 326, 365 344 C 359 366, 328 382, 286 382 C 238 382, 198 364, 182 336 C 160 338, 146 322, 147 300 C 148 280, 164 272, 180 279 ${bald ? 'C 176 257, 181 242, 191 220' : 'C 178 244, 183 204, 196 188'} Z`,
    earHookD: `M 160 294 C 170 292, 175 301, 171 316`,
    jawShadowD: `M 180 330 C 202 368, 248 382, 292 382 C 240 384, 194 368, 176 336 Z`,
    earBox: [144, 274, 44, 68],
    torsoD: `M 188 380 C 222 372, 290 372, 320 382 C 332 388, 340 420, 345 470 L 350 546 C 318 566, 194 566, 162 546 L 169 470 C 174 420, 180 388, 188 380 Z`,
    torsoTopY: 374,
    beltY: 480,
    shadowY: 564,
  };
}

function buildHairBack(spec, g) {
  const { hair = {}, palette } = spec;
  if (hair.customHairBackSvg) return wrapSvg(hair.customHairBackSvg);
  const H = palette.hair || '#393234';
  const HS = palette.hairShadow || '#262022';
  const ribbon = palette.hairRibbon || palette.robe || '#EEE6D1';
  const st = g.strokeOuter;
  const sw = g.strokeW;

  switch (hair.backStyle || 'none') {
    case 'wavy_mullet':
      return wrapSvg(`<g id="hair_back">
        <path d="M 248 152 C 200 153, 160 172, 138 206 C 122 232, 114 260, 108 286 C 97 306, 89 330, 86 356 C 96 354, 104 350, 110 345 C 96 372, 87 402, 89 434 C 109 432, 125 422, 138 410 C 142 424, 156 432, 174 430 C 188 428, 204 420, 218 406 L 246 346 L 258 156 Z"
              fill="${H}"/>
        <path d="M 134 318 C 120 356, 113 394, 115 424 C 127 420, 135 414, 141 406 C 147 420, 161 426, 179 424 C 193 420, 207 412, 218 400 L 228 352 Z" fill="${HS}"/>
        <path d="M 140 250 C 128 268, 134 286, 122 304 C 112 318, 116 334, 106 348 M 154 292 C 138 310, 144 332, 130 352 C 118 370, 122 392, 111 414 M 168 336 C 156 356, 160 380, 148 402"
              fill="none" stroke="#281812" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 248 152 C 200 153, 160 172, 138 206 C 122 232, 114 260, 108 286 C 97 306, 89 330, 86 356 C 96 354, 104 350, 110 345 C 96 372, 87 402, 89 434 C 109 432, 125 422, 138 410 C 142 424, 156 432, 174 430 C 188 428, 204 420, 218 406"
              fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`);
    case 'long_silk_chignon':
      return wrapSvg(`<g id="hair_back">
        <ellipse cx="182" cy="180" rx="30" ry="27" transform="rotate(-18 182 180)" fill="${H}" stroke="${st}" stroke-width="${sw}"/>
        <path d="M 164 162 C 176 176, 192 188, 208 194" fill="none" stroke="#1E1416" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 160 206 C 140 214, 126 232, 122 252 C 135 246, 148 234, 164 214 Z"
              fill="${ribbon}" stroke="${STROKE_INNER}" stroke-width="3.0" stroke-linejoin="round"/>
        <path d="M 246 170 C 202 172, 166 190, 148 222 C 138 240, 136 266, 142 292 C 132 342, 125 404, 122 466 C 146 478, 184 484, 232 482 L 302 468 C 308 414, 308 346, 302 286 L 260 172 Z"
              fill="${H}"/>
        <path d="M 148 340 C 140 396, 138 442, 142 470 C 176 480, 236 478, 296 464 L 298 358 Z" fill="${HS}"/>
        <path d="M 148 326 C 140 378, 136 424, 135 460 M 168 346 C 162 392, 159 434, 158 468" fill="none" stroke="#1E1416" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 246 170 C 202 172, 166 190, 148 222 C 138 240, 136 266, 142 292 C 132 342, 125 404, 122 466 C 146 478, 184 484, 232 482 L 302 468"
              fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`);
    case 'high_topknot':
      return wrapSvg(`<g id="hair_back">
        <ellipse cx="188" cy="148" rx="36" ry="32" transform="rotate(-18 188 148)" fill="${H}" stroke="${st}" stroke-width="${sw}"/>
        <path d="M 170 128 C 180 148, 194 162, 208 168 M 184 120 C 194 140, 206 154, 218 160" fill="none" stroke="#221512" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 164 172 C 180 158, 206 154, 224 162 L 222 176 C 204 168, 182 172, 168 184 Z"
              fill="${palette.belt || '#4A3B32'}" stroke="${STROKE_INNER}" stroke-width="3.4" stroke-linejoin="round"/>
      </g>`);
    case 'twin_buns':
      return wrapSvg(`<g id="hair_back">
        <circle cx="164" cy="186" r="32" fill="${H}" stroke="${st}" stroke-width="${sw}"/>
        <circle cx="322" cy="184" r="26" fill="${H}" stroke="${st}" stroke-width="${sw}"/>
        <path d="M 152 214 C 166 200, 186 196, 200 202" fill="none" stroke="${ribbon}" stroke-width="7" stroke-linecap="round"/>
      </g>`);
    case 'loose_long':
      return wrapSvg(`<g id="hair_back">
        <path d="M 248 156 C 202 158, 164 176, 146 210 C 132 240, 122 308, 114 476 C 146 490, 196 494, 304 480 C 310 416, 310 344, 304 282 L 260 162 Z"
              fill="${H}"/>
        <path d="M 140 340 C 132 405, 130 452, 134 482 C 174 490, 236 488, 298 476 L 300 356 Z" fill="${HS}"/>
        <path d="M 248 156 C 202 158, 164 176, 146 210 C 132 240, 122 308, 114 476 C 146 490, 196 494, 304 480"
              fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`);
    case 'qing_braid':
      return wrapSvg(`<g id="hair_back">
        <path d="M 166 310 C 142 355, 132 415, 126 478 C 134 484, 146 482, 152 472 C 156 420, 166 365, 184 325 Z"
              fill="${H}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 148 355 L 166 365 M 140 390 L 158 400 M 134 425 L 152 435" stroke="#221614" stroke-width="3" stroke-linecap="round"/>
      </g>`);
    default:
      return wrapSvg(`<g id="hair_back"></g>`);
  }
}

function buildHairFront(spec, g) {
  const { hair = {}, face = {}, palette } = spec;
  if (hair.customHairFrontSvg) return wrapSvg(hair.customHairFrontSvg);
  const H = palette.hair || '#393234';
  const HS = palette.hairShadow || '#262022';
  const st = g.strokeOuter;
  const sw = g.strokeW;
  const accColor = face.accessoryColor || '#9A433E';
  // Nhóm tóc sau nối liền đường viền sọ bên trái -> bỏ nét cắt 6px ở vùng giao nhau để gộp thành 1 khối đầu-tóc duy nhất
  const hasSeamlessBackHair = ['wavy_mullet', 'long_silk_chignon', 'loose_long'].includes(
    hair.backStyle || 'none'
  );

  let baseHair = '';
  switch (hair.frontStyle || 'widows_peak') {
    case 'wavy_warrior': {
      const warriorFillD = `M 178 278 C 179 292, 181 304, 186 308 C 193 305, 196 292, 197 274 L 198 248 C 209 246, 219 239, 224 228 C 242 221, 266 222, 282 229 C 296 222, 314 225, 327 232 C 338 228, 348 235, 354 249 C 357 256, 358 265, 359 274 C 369 244, 366 202, 342 178 C 321 158, 286 151, 248 152 C 204 153, 166 170, 146 202 C 134 224, 135 256, 148 282 C 156 274, 168 272, 178 278 Z`;
      const warriorSeamlessStrokeD = `M 244 152 C 284 151, 321 158, 342 178 C 366 202, 369 244, 359 274 C 358 265, 357 256, 354 249 C 348 235, 338 228, 327 232 C 314 225, 296 222, 282 229 C 266 222, 242 221, 224 228 C 219 239, 209 246, 198 248 L 197 274 C 196 292, 193 305, 186 308 C 181 304, 179 292, 178 278 C 168 272, 156 274, 148 282`;
      baseHair = hasSeamlessBackHair
        ? `<path d="${warriorFillD}" fill="${H}"/>
      <path d="M 164 206 C 184 192, 206 196, 226 186 C 248 176, 274 182, 296 192 M 154 234 C 172 222, 192 228, 210 218 M 204 172 C 232 162, 264 166, 292 174 C 312 180, 326 190, 338 202 M 252 204 C 274 198, 298 202, 318 212 C 332 218, 344 226, 350 236 M 322 216 C 331 224, 336 234, 334 244"
            fill="none" stroke="#281812" stroke-width="2.6" stroke-linecap="round"/>
      <path d="${warriorSeamlessStrokeD}" fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="${warriorFillD}" fill="${H}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 152 276 C 142 254, 141 226, 152 204 C 168 178, 200 162, 236 158 C 204 168, 174 188, 164 218 C 157 240, 160 262, 170 274 C 163 272, 156 273, 152 276 Z"
            fill="${HS}" opacity="0.65"/>
      <path d="M 164 206 C 184 192, 206 196, 226 186 C 248 176, 274 182, 296 192 M 154 234 C 172 222, 192 228, 210 218 M 204 172 C 232 162, 264 166, 292 174 C 312 180, 326 190, 338 202 M 252 204 C 274 198, 298 202, 318 212 C 332 218, 344 226, 350 236 M 322 216 C 331 224, 336 234, 334 244"
            fill="none" stroke="#281812" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    }
    case 'parted_curtain_sidelock': {
      const curtainFillD = `M 180 296 C 179 332, 183 366, 192 396 C 199 390, 202 368, 201 338 C 200 318, 200 302, 202 290 C 228 268, 260 245, 286 226 C 308 248, 332 269, 354 290 C 361 258, 357 218, 334 194 C 312 174, 280 168, 246 170 C 204 172, 168 190, 150 222 C 138 244, 139 276, 151 300 C 159 291, 170 290, 180 296 Z`;
      const curtainSeamlessStrokeD = `M 244 170 C 280 168, 312 174, 334 194 C 357 218, 361 258, 354 290 C 332 269, 308 248, 286 226 C 260 245, 228 268, 202 290 C 200 302, 200 318, 201 338 C 202 368, 199 390, 192 396 C 183 366, 179 332, 180 296 C 170 290, 159 291, 151 300`;
      baseHair = hasSeamlessBackHair
        ? `<path d="${curtainFillD}" fill="${H}"/>
      <path d="M 286 226 C 282 208, 268 193, 248 184 M 192 252 C 216 232, 248 216, 278 214 M 296 216 C 318 224, 336 240, 347 262 M 189 304 C 189 334, 191 360, 194 382"
            fill="none" stroke="#1E1416" stroke-width="2.5" stroke-linecap="round"/>
      <path d="${curtainSeamlessStrokeD}" fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="${curtainFillD}" fill="${H}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 155 294 C 145 272, 145 244, 156 222 C 170 198, 198 180, 232 176 C 202 186, 176 206, 166 234 C 158 256, 160 278, 170 291 C 164 290, 159 291, 155 294 Z"
            fill="${HS}" opacity="0.6"/>
      <path d="M 286 226 C 282 208, 268 193, 248 184 M 192 252 C 216 232, 248 216, 278 214 M 296 216 C 318 224, 336 240, 347 262 M 189 304 C 189 334, 191 360, 194 382"
            fill="none" stroke="#1E1416" stroke-width="2.5" stroke-linecap="round"/>`;
      break;
    }
    case 'widows_peak': {
      const peakFillD = `M 178 278 C 179 292, 181 304, 186 308 C 193 305, 196 292, 197 274 L 198 246 C 216 224, 258 220, 294 236 C 318 222, 344 224, 359 258 C 366 228, 360 192, 336 172 C 312 154, 280 150, 244 152 C 200 154, 164 172, 146 204 C 134 226, 136 258, 150 284 C 158 275, 170 274, 178 278 Z`;
      const peakSeamlessStrokeD = `M 244 152 C 280 150, 312 154, 336 172 C 360 192, 366 228, 359 258 C 344 224, 318 222, 294 236 C 258 220, 216 224, 198 246 L 197 274 C 196 292, 193 305, 186 308 C 181 304, 179 292, 178 278 C 170 274, 158 275, 150 284`;
      baseHair = hasSeamlessBackHair
        ? `<path d="${peakFillD}" fill="${H}"/>
      <path d="M 176 196 C 212 178, 258 178, 296 196 M 228 166 C 264 164, 304 172, 330 192"
            fill="none" stroke="#221512" stroke-width="2.6" stroke-linecap="round"/>
      <path d="${peakSeamlessStrokeD}" fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="${peakFillD}" fill="${H}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 176 196 C 212 178, 258 178, 296 196 M 228 166 C 264 164, 304 172, 330 192"
            fill="none" stroke="#221512" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    }
    case 'curly_short': {
      const curlyFillD = `M 178 278 C 179 292, 181 304, 186 308 C 193 305, 196 292, 197 274 L 198 248 C 212 232, 238 226, 260 232 C 280 222, 306 224, 324 234 C 338 228, 352 236, 360 258 C 368 228, 362 192, 338 172 C 314 152, 280 148, 244 150 C 198 152, 162 170, 144 202 C 132 226, 136 258, 150 284 C 158 275, 170 274, 178 278 Z`;
      const curlySeamlessStrokeD = `M 244 150 C 280 148, 314 152, 338 172 C 362 192, 368 228, 360 258 C 352 236, 338 228, 324 234 C 306 224, 280 222, 260 232 C 238 226, 212 232, 198 248 L 197 274 C 196 292, 193 305, 186 308 C 181 304, 179 292, 178 278 C 170 274, 158 275, 150 284`;
      baseHair = hasSeamlessBackHair
        ? `<path d="${curlyFillD}" fill="${H}"/>
      <path d="M 178 196 C 188 182, 208 182, 216 196 M 222 188 C 234 174, 256 174, 264 188 M 272 190 C 284 176, 306 178, 314 194 M 202 216 C 214 204, 234 204, 242 216 M 254 214 C 268 202, 288 204, 296 218"
            fill="none" stroke="#281812" stroke-width="2.8" stroke-linecap="round"/>
      <path d="${curlySeamlessStrokeD}" fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="${curlyFillD}" fill="${H}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 178 196 C 188 182, 208 182, 216 196 M 222 188 C 234 174, 256 174, 264 188 M 272 190 C 284 176, 306 178, 314 194 M 202 216 C 214 204, 234 204, 242 216 M 254 214 C 268 202, 288 204, 296 218"
            fill="none" stroke="#281812" stroke-width="2.8" stroke-linecap="round"/>`;
      break;
    }
    case 'fur_cap':
      baseHair = `<path d="M 156 248 C 166 178, 218 144, 274 148 C 322 152, 354 184, 360 242 Z"
            fill="${accColor}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M 140 258 C 136 232, 164 216, 206 214 C 258 210, 326 214, 364 232 C 374 242, 372 266, 358 272 C 316 252, 232 248, 176 268 C 156 276, 142 272, 140 258 Z"
            fill="#8E6E56" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
      break;
    case 'qing_cap':
      baseHair = `<path d="M 154 252 C 164 184, 214 152, 270 154 C 320 156, 354 188, 360 246 Z"
            fill="#2E3238" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M 248 152 C 258 136, 278 136, 286 154 Z" fill="#B6382E" stroke="${st}" stroke-width="4.5"/>
      <path d="M 144 258 C 196 226, 316 226, 366 254 L 362 272 C 312 248, 198 248, 148 276 Z"
            fill="#3C424A" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>
      <ellipse cx="298" cy="222" rx="11" ry="6" fill="#C83E32" stroke="${STROKE_INNER}" stroke-width="2.6"/>`;
      break;
    case 'scholar_hat':
      baseHair = `<path d="M 178 218 L 186 156 C 190 138, 314 138, 320 158 L 330 220 Z"
            fill="#2B2E36" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M 154 252 C 194 218, 316 218, 360 248 L 356 268 C 312 242, 198 242, 158 272 Z"
            fill="#363B45" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
      break;
    case 'modern_sidepart':
      baseHair = `<path d="M 178 278 C 179 292, 181 303, 187 307 C 193 304, 196 291, 197 274 L 198 240 C 216 218, 254 212, 290 220 C 296 222, 300 232, 303 240 C 309 230, 314 221, 322 223 C 338 227, 350 241, 357 262 C 367 230, 362 188, 338 164 C 314 142, 272 138, 228 144 C 182 151, 148 178, 139 216 C 133 242, 139 268, 152 284 C 160 274, 170 273, 178 278 Z"
            fill="${H}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 154 277 C 144 256, 142 226, 152 202 C 166 172, 199 154, 238 149 C 204 161, 174 184, 164 215 C 157 238, 160 262, 170 274 C 163 273, 158 274, 154 277 Z"
            fill="${HS}" opacity="0.68"/>
      <path d="M 196 188 C 232 169, 282 170, 320 190 M 234 160 C 266 154, 302 160, 328 176" fill="none" stroke="#181213" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    case 'bald_monk':
    default:
      baseHair = '';
      break;
  }

  let acc = '';
  if (face.headAccessory === 'headband') {
    acc = `<path d="M 146 254 C 204 218, 304 212, 362 234 L 364 258 C 304 238, 206 244, 150 278 Z"
            fill="${accColor}" stroke="${st}" stroke-width="5" stroke-linejoin="round"/>
           <path d="M 150 264 L 114 302 L 136 312 L 158 274 Z" fill="${accColor}" stroke="${st}" stroke-width="4.5" stroke-linejoin="round"/>`;
  } else if (face.headAccessory === 'monk_dots_5') {
    acc = `<g fill="#5C4438">
      <circle cx="288" cy="222" r="4.5"/><circle cx="312" cy="223" r="4.5"/>
      <circle cx="276" cy="238" r="4.5"/><circle cx="300" cy="239" r="4.5"/><circle cx="324" cy="240" r="4.5"/>
    </g>`;
  } else if (face.headAccessory === 'monk_dots_6') {
    acc = `<g fill="#5C4438">
      <circle cx="278" cy="218" r="4.2"/><circle cx="301" cy="219" r="4.2"/><circle cx="323" cy="220" r="4.2"/>
      <circle cx="278" cy="235" r="4.2"/><circle cx="301" cy="236" r="4.2"/><circle cx="323" cy="237" r="4.2"/>
    </g>`;
  } else if (face.headAccessory === 'glasses_3q') {
    acc = `<g stroke="#140D0C" stroke-width="8.6" stroke-linejoin="round" stroke-linecap="round">
      <rect x="218" y="274" width="72" height="46" rx="11" fill="#F2F6FA" fill-opacity="0.16"/>
      <rect x="313" y="276" width="53" height="44" rx="11" fill="#F2F6FA" fill-opacity="0.16"/>
      <line x1="290" y1="292" x2="313" y2="293" fill="none" stroke-width="7.8"/>
      <line x1="178" y1="290" x2="218" y2="292" fill="none" stroke-width="7.5"/>
    </g>`;
  }

  return wrapSvg(`<g id="hair_front_hat">${baseHair}${acc}</g>`);
}

function buildBeard(spec, g) {
  const { face = {}, palette } = spec;
  const B = palette.beard || palette.hair || '#393234';
  const st = g.strokeOuter;
  switch (face.beardStyle || 'none') {
    case 'short_stubble':
      return wrapSvg(`<path d="M 186 318 C 194 348, 224 370, 268 374 C 276 364, 290 364, 298 375 C 326 374, 348 362, 358 344 C 350 370, 322 384, 286 384 C 236 384, 194 366, 180 334 Z"
            fill="${B}" stroke="${st}" stroke-width="4" stroke-linejoin="round"/>`);
    case 'full_beard':
      return wrapSvg(`<path d="M 182 312 C 196 336, 226 338, 262 328 C 288 322, 326 324, 346 336 C 362 356, 356 398, 336 418 C 322 432, 296 438, 274 436 C 242 436, 206 420, 190 392 C 176 368, 174 336, 182 312 Z M 266 340 C 262 356, 274 366, 298 366 C 318 366, 326 356, 322 340 C 306 336, 282 336, 266 340 Z"
            fill-rule="evenodd" fill="${B}" stroke="${st}" stroke-width="5.5" stroke-linejoin="round"/>`);
    case 'long_sage_beard':
      return wrapSvg(`<g id="sage_beard">
        <path d="M 196 336 C 200 390, 214 446, 248 474 L 266 456 L 284 476 C 314 452, 334 408, 340 356 C 316 376, 240 376, 196 336 Z"
              fill="${B}" stroke="${st}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M 294 330 C 272 326, 244 336, 226 354 C 250 354, 274 346, 294 338 C 312 346, 332 354, 350 352 C 338 336, 314 326, 294 330 Z"
              fill="${B}" stroke="${st}" stroke-width="4.5" stroke-linejoin="round"/>
      </g>`);
    case 'goatee':
      return wrapSvg(`<path d="M 264 368 C 274 394, 296 402, 314 394 C 322 384, 324 370, 320 362 C 306 376, 280 376, 264 368 Z"
            fill="${B}" stroke="${st}" stroke-width="4.5" stroke-linejoin="round"/>`);
    default:
      return null;
  }
}

function buildTorso(spec, g) {
  const { torso = {}, palette } = spec;
  const ROBE = palette.robe || '#485B57';
  const ROBE_SH = palette.robeShadow || '#33423F';
  const LAPEL = palette.lapel || ROBE;
  const INNER = palette.innerCollar || '#EAE2CE';
  const BELT = palette.belt || '#2D3436';
  const BELT_SH = palette.beltShadow || '#1F2426';
  const collarStyle = torso.collarStyle || 'hanfu_y';
  const beltStyle = torso.beltStyle || 'flat_sash';
  const yTop = g.torsoTopY;
  const bY = g.beltY;

  let collarSvg = '';
  if (collarStyle === 'modern_shirt') {
    if (torso.storytellerVest) {
      const TRIM = palette.belt || '#6C2820';
      collarSvg = `
        <path d="M 224 ${yTop} L 274 ${yTop+84} L 316 ${yTop} Z" fill="${INNER}"/>
        <path d="M 232 ${yTop} L 274 ${yTop+40} L 308 ${yTop} Z" fill="${palette.skinShadow || '#D8BEB0'}"/>
        <line x1="274" y1="${yTop+38}" x2="274" y2="${yTop+84}" stroke="${STROKE_INNER}" stroke-width="2.8"/>
        <circle cx="274" cy="${yTop+56}" r="3.2" fill="${TRIM}"/>
        <path d="M 220 ${yTop} L 274 ${yTop+88} L 318 ${yTop}" fill="none" stroke="${TRIM}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 220 ${yTop} L 274 ${yTop+88} L 318 ${yTop}" fill="none" stroke="${STROKE_INNER}" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 216 ${yTop} L 253 ${yTop+45} L 274 ${yTop+33} L 236 ${yTop} Z" fill="${LAPEL}" stroke="${STROKE_INNER}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M 316 ${yTop} L 296 ${yTop+45} L 274 ${yTop+33} L 302 ${yTop} Z" fill="${LAPEL}" stroke="${STROKE_INNER}" stroke-width="3.4" stroke-linejoin="round"/>
        <g id="storyteller_mic">
          <rect x="242" y="${yTop+50}" width="11" height="17" rx="4" transform="rotate(-24 247 ${yTop+58})" fill="#262224" stroke="#140D0C" stroke-width="2.4"/>
          <circle cx="244" cy="${yTop+48}" r="4.2" fill="#7D8894" stroke="#140D0C" stroke-width="2.2"/>
        </g>
        <g id="chest_pocket">
          <path d="M 294 ${yTop+96} L 326 ${yTop+96} L 326 ${yTop+124} C 326 ${yTop+132}, 294 ${yTop+132}, 294 ${yTop+124} Z" fill="${ROBE_SH}" stroke="${STROKE_INNER}" stroke-width="2.8" stroke-linejoin="round"/>
          <line x1="304" y1="${yTop+82}" x2="306" y2="${yTop+98}" stroke="#D8AE52" stroke-width="4.4" stroke-linecap="round"/>
          <line x1="304" y1="${yTop+82}" x2="306" y2="${yTop+98}" stroke="${STROKE_INNER}" stroke-width="1.6" stroke-linecap="round"/>
        </g>
        <path d="M 162 ${yTop+156} C 224 ${yTop+166}, 292 ${yTop+166}, 350 ${yTop+156} L 352 ${yTop+178} C 292 ${yTop+188}, 224 ${yTop+188}, 160 ${yTop+178} Z" fill="${TRIM}" stroke="${STROKE_INNER}" stroke-width="3.0"/>
      `;
    } else {
      collarSvg = `
        <path d="M 232 ${yTop} L 274 ${yTop+42} L 308 ${yTop} Z" fill="${ palette.skinShadow || '#D8BEB0' }"/>
        <path d="M 216 ${yTop} L 254 ${yTop+46} L 274 ${yTop+34} L 236 ${yTop} Z" fill="${LAPEL}" stroke="${STROKE_INNER}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M 316 ${yTop} L 296 ${yTop+46} L 274 ${yTop+34} L 302 ${yTop} Z" fill="${LAPEL}" stroke="${STROKE_INNER}" stroke-width="3.6" stroke-linejoin="round"/>
        <line x1="274" y1="${yTop+38}" x2="274" y2="${yTop+185}" stroke="${STROKE_INNER}" stroke-width="3.4"/>
        <path d="M 236 ${yTop+18} L 274 ${yTop+128} L 306 ${yTop+18}" fill="none" stroke="#24344D" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="256" y="${yTop+128}" width="36" height="28" rx="4" fill="#FAF6EE" stroke="${STROKE_INNER}" stroke-width="3.2"/>
        <rect x="258" y="${yTop+130}" width="32" height="6" rx="1.5" fill="#24344D"/>
        <circle cx="266" cy="${yTop+145}" r="4" fill="#7D9AB5"/>
        <line x1="274" y1="${yTop+143}" x2="286" y2="${yTop+143}" stroke="#7D9AB5" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="274" y1="${yTop+149}" x2="284" y2="${yTop+149}" stroke="#9BB0C4" stroke-width="2.2" stroke-linecap="round"/>
      `;
    }
  } else if (collarStyle === 'monk_kasaya') {
    collarSvg = `
      <path d="M 232 ${yTop} L 276 ${yTop+44} L 308 ${yTop} Z" fill="${INNER}" stroke="${STROKE_INNER}" stroke-width="3.4"/>
      <path d="M 212 ${yTop} L 316 ${bY+10} L 290 ${bY+14} L 192 ${yTop+12} Z" fill="${LAPEL}" stroke="${STROKE_INNER}" stroke-width="3.6"/>
      <path d="M 218 ${yTop+28} L 348 ${yTop+90} L 350 564 L 226 564 C 212 510, 210 460, 218 ${yTop+28} Z" fill="${BELT}" stroke="${STROKE_INNER}" stroke-width="3.6"/>
      <circle cx="232" cy="${yTop+44}" r="14" fill="#DFB860" stroke="${STROKE_INNER}" stroke-width="3.6"/>
    `;
  } else {
    collarSvg = `
      <path d="M 234 ${yTop-6} L 276 ${yTop+48} L 308 ${yTop-6} Z" fill="${INNER}" stroke="${STROKE_INNER}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M 316 ${yTop-6} L 264 ${yTop+66} L 282 ${yTop+76} L 334 ${yTop+4} Z" fill="${LAPEL}" stroke="${STROKE_INNER}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M 210 ${yTop-6} L 320 ${bY+10} L 292 ${bY+14} L 188 ${yTop+6} Z" fill="${LAPEL}" stroke="${STROKE_INNER}" stroke-width="3.6" stroke-linejoin="round"/>
    `;
    if (collarStyle === 'fur_collar') {
      collarSvg += `<path d="M 196 ${yTop+6} C 204 ${yTop+36}, 236 ${yTop+72}, 268 ${yTop+96} L 324 ${yTop+12} L 302 ${yTop+4} L 268 ${yTop+64} L 222 ${yTop+2} Z"
            fill="#B19179" stroke="${STROKE_INNER}" stroke-width="3.8" stroke-linejoin="round"/>`;
    }
  }

  let beltSvg = '';
  if (beltStyle === 'flat_sash') {
    beltSvg = `
      <path d="M 162 ${bY} C 224 ${bY+7}, 292 ${bY+7}, 350 ${bY} L 352 ${bY+26} C 292 ${bY+33}, 224 ${bY+33}, 160 ${bY+26} Z"
            fill="${BELT}" stroke="${STROKE_INNER}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M 162 ${bY+16} C 224 ${bY+23}, 292 ${bY+23}, 350 ${bY+16} L 352 ${bY+26} C 292 ${bY+33}, 224 ${bY+33}, 160 ${bY+26} Z" fill="${BELT_SH}"/>
      <path d="M 170 ${bY+13} C 226 ${bY+19}, 290 ${bY+19}, 344 ${bY+13}" fill="none" stroke="${STROKE_DETAIL}" stroke-width="2.4" stroke-linecap="round"/>
    `;
  } else if (beltStyle === 'sash_with_ribbons') {
    beltSvg = `
      <path d="M 164 ${bY} C 226 ${bY+7}, 290 ${bY+7}, 346 ${bY} L 348 ${bY+24} C 290 ${bY+31}, 226 ${bY+31}, 162 ${bY+24} Z"
            fill="${BELT}" stroke="${STROKE_INNER}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M 164 ${bY+15} C 226 ${bY+22}, 290 ${bY+22}, 346 ${bY+15} L 348 ${bY+24} C 290 ${bY+31}, 226 ${bY+31}, 162 ${bY+24} Z" fill="${BELT_SH}"/>
      <path d="M 280 ${bY+8} L 270 ${bY+58} L 285 ${bY+59} L 293 ${bY+10} Z" fill="${LAPEL}" stroke="${STROKE_INNER}" stroke-width="3.0" stroke-linejoin="round"/>
      <path d="M 291 ${bY+8} L 298 ${bY+52} L 311 ${bY+50} L 302 ${bY+8} Z" fill="${BELT}" stroke="${STROKE_INNER}" stroke-width="3.0" stroke-linejoin="round"/>
    `;
  } else if (beltStyle === 'rope_belt') {
    beltSvg = `
      <path d="M 162 ${bY+4} C 224 ${bY+11}, 292 ${bY+11}, 350 ${bY+4} L 351 ${bY+24} C 292 ${bY+31}, 224 ${bY+31}, 161 ${bY+24} Z"
            fill="${BELT}" stroke="${STROKE_INNER}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M 182 ${bY+6} L 198 ${bY+25} M 214 ${bY+8} L 230 ${bY+27} M 248 ${bY+9} L 264 ${bY+28} M 310 ${bY+8} L 326 ${bY+26}" stroke="${STROKE_INNER}" stroke-width="3.0"/>
      <circle cx="286" cy="${bY+18}" r="13" fill="${BELT}" stroke="${STROKE_INNER}" stroke-width="3.6"/>
      <path d="M 280 ${bY+28} L 270 ${bY+64} L 284 ${bY+65} L 290 ${bY+28} Z" fill="${BELT}" stroke="${STROKE_INNER}" stroke-width="3.4"/>
      <path d="M 290 ${bY+28} L 298 ${bY+60} L 311 ${bY+58} L 299 ${bY+28} Z" fill="${BELT_SH}" stroke="${STROKE_INNER}" stroke-width="3.4"/>
    `;
  }

  return wrapSvg(`
    <g id="torso_armless">
      <g clip-path="url(#torso-clip)">
        <path d="${g.torsoD}" fill="${ROBE}"/>
        <path d="M 156 ${yTop} L 210 ${yTop} C 200 ${yTop+58}, 198 ${yTop+126}, 206 568 L 156 568 Z" fill="${ROBE_SH}"/>
        <path d="M 200 ${yTop-2} C 244 ${yTop+24}, 306 ${yTop+24}, 332 ${yTop+2} L 332 ${yTop-6} L 200 ${yTop-6} Z" fill="${ROBE_SH}"/>
        ${collarSvg}
        ${beltSvg}
        ${torso.customTorsoExtraSvg || ''}
      </g>
      <path d="${g.torsoD}" fill="none" stroke="${g.strokeOuter}" stroke-width="${g.strokeW}" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `, `<clipPath id="torso-clip"><path d="${g.torsoD}"/></clipPath>`);
}

function buildExpressions(spec, g) {
  const { face = {} } = spec;
  const [lx, ly] = g.eyeL;
  const [rx, ry] = g.eyeR;
  const [mx, my] = g.mouthPos;
  const eyeColor = '#2B1412';
  const browColor = spec.archetype === 'elder' ? (spec.palette.hair || '#D0CFCD') : '#2B1914';
  const hasLash = !!face.eyelash;
  const isTypeA = face.eyeType === 'type_a_sclera';

  const lashL = hasLash ? `<path d="M ${lx-10} ${ly-12} C ${lx-16} ${ly-14}, ${lx-20} ${ly-17}, ${lx-21} ${ly-20}" fill="none" stroke="${eyeColor}" stroke-width="3.6" stroke-linecap="round"/>` : '';
  const lashR = hasLash ? `<path d="M ${rx+8} ${ry-11} C ${rx+12} ${ry-13}, ${rx+15} ${ry-16}, ${rx+16} ${ry-19}" fill="none" stroke="${eyeColor}" stroke-width="3.4" stroke-linecap="round"/>` : '';

  const neutralEyeBody = isTypeA ? `
    <ellipse cx="${lx}" cy="${ly}" rx="15.5" ry="17.5" fill="#F9F7F1" stroke="${g.strokeOuter}" stroke-width="3.8"/>
    <ellipse cx="${lx+2.5}" cy="${ly+1}" rx="12.2" ry="14.5" fill="${eyeColor}"/>
    <ellipse cx="${rx}" cy="${ry}" rx="12.8" ry="16" fill="#F9F7F1" stroke="${g.strokeOuter}" stroke-width="3.6"/>
    <ellipse cx="${rx+1.5}" cy="${ry+1}" rx="10.2" ry="13.2" fill="${eyeColor}"/>
    ${lashL}${lashR}
  ` : `
    <ellipse cx="${lx}" cy="${ly}" rx="11" ry="15.6" fill="${eyeColor}"/>
    <ellipse cx="${rx}" cy="${ry}" rx="9.2" ry="14.6" fill="${eyeColor}"/>
    ${lashL}${lashR}
  `;

  const eyes = {
    neutral: wrapSvg(neutralEyeBody),
    happy: wrapSvg(`
      <path d="M ${lx-17} ${ly+3} C ${lx-9} ${ly-12}, ${lx+9} ${ly-12}, ${lx+17} ${ly+3}" fill="none" stroke="${eyeColor}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M ${rx-14} ${ry+3} C ${rx-7} ${ry-11}, ${rx+8} ${ry-11}, ${rx+13} ${ry+3}" fill="none" stroke="${eyeColor}" stroke-width="5.0" stroke-linecap="round"/>
    `),
    sad: wrapSvg(`
      <g>
        <clipPath id="sad-both"><path d="M ${lx-20} ${ly-7} L ${lx+20} ${ly} L ${lx+20} ${ly+24} L ${lx-20} ${ly+24} Z M ${rx-18} ${ry} L ${rx+18} ${ry-6} L ${rx+18} ${ry+24} L ${rx-18} ${ry+24} Z"/></clipPath>
        <g clip-path="url(#sad-both)">${neutralEyeBody}</g>
        <path d="M ${lx-16} ${ly-7} L ${lx+15} ${ly}" fill="none" stroke="${g.strokeOuter}" stroke-width="4.0" stroke-linecap="round"/>
        <path d="M ${rx-13} ${ry} L ${rx+13} ${ry-6}" fill="none" stroke="${g.strokeOuter}" stroke-width="3.8" stroke-linecap="round"/>
        <ellipse cx="${lx-11}" cy="${ly+14}" rx="4.5" ry="3" fill="#DCEFF7" opacity="0.86"/>
      </g>
    `),
    angry: wrapSvg(`
      <g>
        <clipPath id="ang-both"><path d="M ${lx-20} ${ly-14} L ${lx+20} ${ly-3} L ${lx+20} ${ly+24} L ${lx-20} ${ly+24} Z M ${rx-18} ${ry-3} L ${rx+18} ${ry-13} L ${rx+18} ${ry+24} L ${rx-18} ${ry+24} Z"/></clipPath>
        <g clip-path="url(#ang-both)">${neutralEyeBody}</g>
      </g>
    `),
    surprised: wrapSvg(`
      <ellipse cx="${lx}" cy="${ly-1}" rx="16.2" ry="19.2" fill="#F9F7F1" stroke="${g.strokeOuter}" stroke-width="4.0"/>
      <ellipse cx="${lx+2}" cy="${ly}" rx="8.4" ry="10.0" fill="${eyeColor}"/>
      <ellipse cx="${rx}" cy="${ry-1}" rx="13.4" ry="17.6" fill="#F9F7F1" stroke="${g.strokeOuter}" stroke-width="3.8"/>
      <ellipse cx="${rx}" cy="${ry}" rx="7.0" ry="9.2" fill="${eyeColor}"/>
    `),
    fearful: wrapSvg(`
      <ellipse cx="${lx}" cy="${ly-1}" rx="16.6" ry="18.6" fill="#F9F7F1" stroke="${g.strokeOuter}" stroke-width="4.0"/>
      <ellipse cx="${lx+2}" cy="${ly}" rx="6.0" ry="7.2" fill="${eyeColor}"/>
      <ellipse cx="${rx}" cy="${ry-1}" rx="13.6" ry="17.0" fill="#F9F7F1" stroke="${g.strokeOuter}" stroke-width="3.8"/>
      <ellipse cx="${rx-1}" cy="${ry}" rx="5.2" ry="6.4" fill="${eyeColor}"/>
      <path d="M ${lx-15} ${ly+16} C ${lx-5} ${ly+12}, ${lx+7} ${ly+12}, ${lx+15} ${ly+16}" fill="none" stroke="${STROKE_INNER}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M ${rx-13} ${ry+15} C ${rx-5} ${ry+12}, ${rx+5} ${ry+12}, ${rx+12} ${ry+15}" fill="none" stroke="${STROKE_INNER}" stroke-width="2.4" stroke-linecap="round"/>
    `),
    blink: wrapSvg(`
      <path d="M ${lx-16} ${ly+4} C ${lx-6} ${ly+8}, ${lx+7} ${ly+8}, ${lx+16} ${ly+4}" fill="none" stroke="${g.strokeOuter}" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M ${rx-13} ${ry+4} C ${rx-6} ${ry+8}, ${rx+6} ${ry+8}, ${rx+13} ${ry+4}" fill="none" stroke="${g.strokeOuter}" stroke-width="4.3" stroke-linecap="round"/>
    `),
  };

  const bStyle = face.browStyle || (g.isPetite ? 'slender_arch' : 'sword_bold');
  const bw = bStyle === 'slender_arch' ? 6.5 : bStyle === 'monk_gentle' ? 7.8 : 10.2;
  const browStrokeAttr = spec.archetype === 'elder'
    ? `stroke="${g.strokeOuter}" stroke-width="2.5"`
    : '';
  const hasGlasses = face.headAccessory === 'glasses_3q';
  const by = ly - (hasGlasses ? 36 : 26);

  const brows = {
    neutral: bStyle === 'sword_bold' ? wrapSvg(`
      <path d="M ${lx-26} ${by-2} L ${lx+23} ${by+6} L ${lx+21} ${by+15} L ${lx-28} ${by+7} Z" fill="${browColor}" ${browStrokeAttr}/>
      <path d="M ${rx-15} ${by+7} L ${rx+19} ${by} L ${rx+20} ${by+9} L ${rx-13} ${by+15} Z" fill="${browColor}" ${browStrokeAttr}/>
    `) : wrapSvg(`
      <path d="M ${lx-20} ${by} C ${lx-8} ${by-3}, ${lx+7} ${by-2}, ${lx+18} ${by+1}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>
      <path d="M ${rx-14} ${by+2} C ${rx-4} ${by-1}, ${rx+8} ${by-1}, ${rx+16} ${by+2}" fill="none" stroke="${browColor}" stroke-width="${bw-0.6}" stroke-linecap="round"/>
    `),
    happy: wrapSvg(`
      <path d="M ${lx-24} ${by-6} C ${lx-8} ${by-15}, ${lx+10} ${by-14}, ${lx+22} ${by-6}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>
      <path d="M ${rx-14} ${by-5} C ${rx-4} ${by-13}, ${rx+9} ${by-13}, ${rx+17} ${by-5}" fill="none" stroke="${browColor}" stroke-width="${bw-0.6}" stroke-linecap="round"/>
    `),
    sad: wrapSvg(`
      <path d="M ${lx-24} ${by+8} C ${lx-8} ${by+6}, ${lx+8} ${by-3}, ${lx+22} ${by-11}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>
      <path d="M ${rx-15} ${by-10} C ${rx-4} ${by-1}, ${rx+8} ${by+6}, ${rx+18} ${by+8}" fill="none" stroke="${browColor}" stroke-width="${bw-0.6}" stroke-linecap="round"/>
    `),
    angry: wrapSvg(`
      <path d="M ${lx-24} ${by-6} L ${lx+24} ${by+14}" fill="none" stroke="${browColor}" stroke-width="${bw+0.8}" stroke-linecap="round"/>
      <path d="M ${rx-16} ${by+14} L ${rx+19} ${by-4}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>
      <path d="M ${(lx+rx)/2 - 4} ${by+4} L ${(lx+rx)/2 - 2} ${by+15} M ${(lx+rx)/2 + 6} ${by+5} L ${(lx+rx)/2 + 4} ${by+16}" fill="none" stroke="${STROKE_INNER}" stroke-width="2.8" stroke-linecap="round"/>
    `),
    surprised: wrapSvg(`
      <path d="M ${lx-22} ${by-13} C ${lx-8} ${by-23}, ${lx+10} ${by-22}, ${lx+22} ${by-12}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>
      <path d="M ${rx-14} ${by-11} C ${rx-4} ${by-20}, ${rx+8} ${by-20}, ${rx+16} ${by-10}" fill="none" stroke="${browColor}" stroke-width="${bw-0.6}" stroke-linecap="round"/>
    `),
    fearful: wrapSvg(`
      <path d="M ${lx-25} ${by+4} C ${lx-9} ${by+3}, ${lx+8} ${by-7}, ${lx+23} ${by-16}" fill="none" stroke="${browColor}" stroke-width="${bw-0.5}" stroke-linecap="round"/>
      <path d="M ${rx-16} ${by-15} C ${rx-4} ${by-5}, ${rx+8} ${by+3}, ${rx+19} ${by+5}" fill="none" stroke="${browColor}" stroke-width="${bw-1}" stroke-linecap="round"/>
      <path d="M ${(lx+rx)/2} ${by-10} L ${(lx+rx)/2 + 1} ${by+2}" fill="none" stroke="${STROKE_DETAIL}" stroke-width="2.5" stroke-linecap="round"/>
    `),
  };

  const mouths = {
    neutral: (g.isPetite || spec.archetype === 'modern_host') ? wrapSvg(`
      <path d="M ${mx-16} ${my-1} C ${mx-7} ${my+4}, ${mx+6} ${my+4}, ${mx+15} ${my-2}" fill="none" stroke="${STROKE_INNER}" stroke-width="3.7" stroke-linecap="round"/>
    `) : wrapSvg(`
      <path d="M ${mx-19} ${my-1} L ${mx+19} ${my+2}" fill="none" stroke="${STROKE_INNER}" stroke-width="4.0" stroke-linecap="round"/>
    `),
    happy: wrapSvg(`
      <g>
        <clipPath id="m-hap"><path d="M ${mx-22} ${my-7} C ${mx-7} ${my-4}, ${mx+9} ${my-4}, ${mx+21} ${my-7} C ${mx+21} ${my+11}, ${mx+8} ${my+19}, ${mx-1} ${my+19} C ${mx-12} ${my+19}, ${mx-22} ${my+10}, ${mx-22} ${my-7} Z"/></clipPath>
        <path d="M ${mx-22} ${my-7} C ${mx-7} ${my-4}, ${mx+9} ${my-4}, ${mx+21} ${my-7} C ${mx+21} ${my+11}, ${mx+8} ${my+19}, ${mx-1} ${my+19} C ${mx-12} ${my+19}, ${mx-22} ${my+10}, ${mx-22} ${my-7} Z" fill="#5E211E"/>
        <ellipse cx="${mx}" cy="${my+15}" rx="15" ry="8.5" fill="#E06D65" clip-path="url(#m-hap)"/>
        <path d="M ${mx-22} ${my-7} C ${mx-7} ${my-4}, ${mx+9} ${my-4}, ${mx+21} ${my-7} C ${mx+21} ${my+11}, ${mx+8} ${my+19}, ${mx-1} ${my+19} C ${mx-12} ${my+19}, ${mx-22} ${my+10}, ${mx-22} ${my-7} Z"
              fill="none" stroke="${STROKE_INNER}" stroke-width="3.7" stroke-linejoin="round"/>
      </g>
    `),
    sad: wrapSvg(`
      <path d="M ${mx-16} ${my+7} C ${mx-7} ${my}, ${mx+6} ${my}, ${mx+15} ${my+7}" fill="none" stroke="${STROKE_INNER}" stroke-width="3.7" stroke-linecap="round"/>
    `),
    angry: wrapSvg(`
      <g>
        <clipPath id="m-ang"><path d="M ${mx-22} ${my-6} C ${mx-8} ${my-9}, ${mx+10} ${my-9}, ${mx+21} ${my-5} C ${mx+24} ${my+5}, ${mx+21} ${my+18}, ${mx+10} ${my+19} C ${mx-4} ${my+20}, ${mx-18} ${my+19}, ${mx-24} ${my+10} C ${mx-26} ${my+4}, ${mx-25} ${my-2}, ${mx-22} ${my-6} Z"/></clipPath>
        <path d="M ${mx-22} ${my-6} C ${mx-8} ${my-9}, ${mx+10} ${my-9}, ${mx+21} ${my-5} C ${mx+24} ${my+5}, ${mx+21} ${my+18}, ${mx+10} ${my+19} C ${mx-4} ${my+20}, ${mx-18} ${my+19}, ${mx-24} ${my+10} C ${mx-26} ${my+4}, ${mx-25} ${my-2}, ${mx-22} ${my-6} Z" fill="#5E211E"/>
        <rect x="${mx-26}" y="${my-10}" width="52" height="8.5" fill="#FAF6EE" clip-path="url(#m-ang)"/>
        <ellipse cx="${mx}" cy="${my+16}" rx="15" ry="8.5" fill="#E06D65" clip-path="url(#m-ang)"/>
        <path d="M ${mx-22} ${my-6} C ${mx-8} ${my-9}, ${mx+10} ${my-9}, ${mx+21} ${my-5} C ${mx+24} ${my+5}, ${mx+21} ${my+18}, ${mx+10} ${my+19} C ${mx-4} ${my+20}, ${mx-18} ${my+19}, ${mx-24} ${my+10} C ${mx-26} ${my+4}, ${mx-25} ${my-2}, ${mx-22} ${my-6} Z" fill="none" stroke="${STROKE_INNER}" stroke-width="3.7" stroke-linejoin="round"/>
      </g>
    `),
    surprised: wrapSvg(`
      <g>
        <clipPath id="m-sur"><ellipse cx="${mx+1}" cy="${my+4}" rx="12.5" ry="16"/></clipPath>
        <ellipse cx="${mx+1}" cy="${my+4}" rx="12.5" ry="16" fill="#5E211E"/>
        <ellipse cx="${mx+1}" cy="${my+16}" rx="9.5" ry="6.5" fill="#E06D65" clip-path="url(#m-sur)"/>
        <ellipse cx="${mx+1}" cy="${my+4}" rx="12.5" ry="16" fill="none" stroke="${STROKE_INNER}" stroke-width="3.7"/>
      </g>
    `),
    fearful: wrapSvg(`
      <g>
        <clipPath id="m-fear"><path d="M ${mx-21} ${my+5} C ${mx-17} ${my-5}, ${mx-5} ${my-7}, ${mx+3} ${my-4} C ${mx+11} ${my-7}, ${mx+20} ${my-3}, ${mx+21} ${my+7} C ${mx+22} ${my+15}, ${mx+12} ${my+18}, ${mx+1} ${my+14} C ${mx-10} ${my+18}, ${mx-23} ${my+14}, ${mx-21} ${my+5} Z"/></clipPath>
        <path d="M ${mx-21} ${my+5} C ${mx-17} ${my-5}, ${mx-5} ${my-7}, ${mx+3} ${my-4} C ${mx+11} ${my-7}, ${mx+20} ${my-3}, ${mx+21} ${my+7} C ${mx+22} ${my+15}, ${mx+12} ${my+18}, ${mx+1} ${my+14} C ${mx-10} ${my+18}, ${mx-23} ${my+14}, ${mx-21} ${my+5} Z" fill="#5E211E"/>
        <rect x="${mx-23}" y="${my-8}" width="48" height="7" fill="#FAF6EE" clip-path="url(#m-fear)"/>
        <ellipse cx="${mx}" cy="${my+14}" rx="13" ry="6.5" fill="#E06D65" clip-path="url(#m-fear)"/>
        <path d="M ${mx-21} ${my+5} C ${mx-17} ${my-5}, ${mx-5} ${my-7}, ${mx+3} ${my-4} C ${mx+11} ${my-7}, ${mx+20} ${my-3}, ${mx+21} ${my+7} C ${mx+22} ${my+15}, ${mx+12} ${my+18}, ${mx+1} ${my+14} C ${mx-10} ${my+18}, ${mx-23} ${my+14}, ${mx-21} ${my+5} Z" fill="none" stroke="${STROKE_INNER}" stroke-width="3.7" stroke-linejoin="round"/>
      </g>
    `),
    talk_half: wrapSvg(`
      <ellipse cx="${mx}" cy="${my+1}" rx="13.5" ry="8" fill="#5E211E" stroke="${STROKE_INNER}" stroke-width="3.5"/>
    `),
  };

  return { eyes, brows, mouths };
}

function buildFloatingHandsAndProp(spec, g) {
  const skinBase = spec.palette.skin || '#EEC0A2';
  const skinShadow = spec.palette.skinShadow || '#D4A186';
  const [cx, cy] = g.handPivot;
  const st = g.strokeOuter;
  const sw = g.strokeW;

  // Simple chibi floating hands — clean rounded silhouettes, minimal inner lines
  const grip = wrapSvg(`<g id="hand_front_grip" transform="translate(${cx}, ${cy}) rotate(28)">
    <rect x="-20" y="-19" width="40" height="38" rx="18"
          fill="${skinBase}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M -16 6 C -8 16, 8 16, 16 6 C 14 15, 6 17, 0 17 C -8 17, -14 14, -16 6 Z" fill="${skinShadow}"/>
    <path d="M -6 -9 C 4 -10, 12 -5, 10 2" fill="none" stroke="${STROKE_INNER}" stroke-width="3.2" stroke-linecap="round"/>
  </g>`);

  // Simple chibi pointing hand — smooth rounded body + single clean index finger
  const px = cx + 6, py = cy - 28;
  const point = wrapSvg(`<g id="hand_front_point" transform="translate(${px}, ${py}) rotate(-8)">
    <path d="M -19 -6 C -19 -17, -8 -20, 4 -17 L 28 -18 C 36 -18, 38 -8, 29 -6 L 12 -5 C 16 4, 12 18, -1 19 C -13 20, -20 11, -19 -6 Z"
          fill="${skinBase}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M -15 6 C -8 16, 4 17, 10 11 C 8 17, -3 19, -11 16 C -15 14, -16 10, -15 6 Z" fill="${skinShadow}"/>
    <path d="M -4 -8 C 4 -8, 8 -3, 4 2" fill="none" stroke="${STROKE_INNER}" stroke-width="3.0" stroke-linecap="round"/>
  </g>`);

  // Simple chibi open palm — smooth chubby thumb + 3 soft rounded fingers (minimal, cute)
  const mx = cx + 10, my = cy - 24;
  const palm = wrapSvg(`<g id="hand_front_palm" transform="translate(${mx}, ${my}) rotate(10)">
    <path d="M -19 5 C -24 -2, -21 -12, -14 -12 C -10 -12, -8 -7, -7 -4 C -7 -16, -1 -22, 4 -21 C 9 -20, 9 -12, 8 -7 C 11 -18, 18 -21, 22 -17 C 26 -13, 22 -4, 19 0 C 24 -7, 30 -7, 31 -2 C 32 3, 26 10, 20 14 C 14 21, 3 23, -7 21 C -16 19, -20 13, -19 5 Z"
          fill="${skinBase}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M -15 9 C -8 18, 6 20, 17 12 C 12 19, 2 21, -7 19 C -13 18, -16 14, -15 9 Z" fill="${skinShadow}"/>
  </g>`);

  // Simple chibi cupped holding hand — clean smooth crescent + soft cel shadow
  const hx = cx + 6, hy = cy + 6;
  const hold = wrapSvg(`<g id="hand_front_hold" transform="translate(${hx}, ${hy})">
    <path d="M -23 -2 C -23 -11, -14 -14, -6 -9 C 2 -6, 12 -6, 20 -10 C 27 -13, 31 -5, 24 4 C 15 14, -9 15, -19 7 C -22 4, -23 1, -23 -2 Z"
          fill="${skinBase}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M -18 3 C -8 11, 10 12, 21 4 C 15 11, 3 13, -9 12 C -15 11, -18 7, -18 3 Z" fill="${skinShadow}"/>
  </g>`);

  const propSpec = spec.prop || { type: 'none' };
  let propSvg = null;
  if (propSpec.customPropSvg) {
    propSvg = wrapSvg(`<g transform="translate(${cx}, ${cy})">${propSpec.customPropSvg}</g>`);
  } else {
    switch (propSpec.type || 'none') {
      case 'heavy_iron_sword':
        propSvg = wrapSvg(`<g transform="translate(${cx}, ${cy}) rotate(28)">
          <path d="M -14 -32 L -17 -196 C -17 -214, 17 -214, 17 -196 L 14 -32 Z" fill="#3E424A" stroke="${st}" stroke-width="5.5" stroke-linejoin="round"/>
          <path d="M 0 -209 L 15 -196 L 12 -32 L 0 -32 Z" fill="#2A2D34"/>
          <line x1="0" y1="-198" x2="0" y2="-38" stroke="#5E6470" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M -27 -35 L 27 -35 L 23 -22 L -23 -22 Z" fill="#5E4F43" stroke="${st}" stroke-width="5" stroke-linejoin="round"/>
          <rect x="-7" y="-22" width="14" height="48" rx="4" fill="#4A3528" stroke="${st}" stroke-width="4.5"/>
          <line x1="-6" y1="-10" x2="6" y2="-6" stroke="${STROKE_DETAIL}" stroke-width="2.2"/>
          <line x1="-6" y1="6" x2="6" y2="10" stroke="${STROKE_DETAIL}" stroke-width="2.2"/>
          <circle cx="0" cy="32" r="9.5" fill="#5E4F43" stroke="${st}" stroke-width="4.5"/>
        </g>`);
        break;
      case 'slender_jade_sword':
        propSvg = wrapSvg(`<g transform="translate(${cx}, ${cy}) rotate(28)">
          <path d="M -7.5 -30 L -5.5 -194 L 0 -216 L 5.5 -194 L 7.5 -30 Z" fill="#E6ECF2" stroke="${st}" stroke-width="4.8" stroke-linejoin="round"/>
          <path d="M 0 -212 L 5 -194 L 6.5 -30 L 0 -30 Z" fill="#C4D0DC"/>
          <line x1="0" y1="-196" x2="0" y2="-34" stroke="#F6F9FC" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M -21 -32 C -12 -24, 12 -24, 21 -32 L 17 -21 C 8 -18, -8 -18, -17 -21 Z" fill="#E2BA64" stroke="${st}" stroke-width="4.4" stroke-linejoin="round"/>
          <rect x="-5.5" y="-21" width="11" height="46" rx="3" fill="#7A563E" stroke="${st}" stroke-width="4.2"/>
          <circle cx="0" cy="30" r="7.5" fill="#E2BA64" stroke="${st}" stroke-width="4.2"/>
          <path d="M 0 38 C 6 50, 14 60, 10 74" fill="none" stroke="#9E2E28" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M 2 38 C 12 48, 22 56, 20 68" fill="none" stroke="#C23E36" stroke-width="3.0" stroke-linecap="round"/>
        </g>`);
        break;
      case 'bamboo_staff':
        propSvg = wrapSvg(`<g transform="translate(${cx}, ${cy}) rotate(28)">
          <rect x="-7" y="-210" width="14" height="270" rx="5" fill="#7FA668" stroke="${st}" stroke-width="5"/>
          <line x1="-8" y1="-152" x2="8" y2="-152" stroke="${STROKE_INNER}" stroke-width="4"/>
          <line x1="-8" y1="-88" x2="8" y2="-88" stroke="${STROKE_INNER}" stroke-width="4"/>
          <line x1="-8" y1="-26" x2="8" y2="-26" stroke="${STROKE_INNER}" stroke-width="4"/>
        </g>`);
        break;
      case 'saber_dao':
        propSvg = wrapSvg(`<g transform="translate(${cx}, ${cy}) rotate(28)">
          <path d="M -8 -30 C -12 -108, -17 -172, 8 -214 C 21 -175, 17 -108, 12 -30 Z" fill="#DCE4EC" stroke="${st}" stroke-width="5.2" stroke-linejoin="round"/>
          <ellipse cx="2" cy="-26" rx="22" ry="7" fill="#D8AC52" stroke="${st}" stroke-width="4.5"/>
          <rect x="-6" y="-21" width="12" height="46" rx="4" fill="#6E4432" stroke="${st}" stroke-width="4.5"/>
          <circle cx="0" cy="31" r="9" fill="#D8AC52" stroke="${st}" stroke-width="4.5"/>
        </g>`);
        break;
      case 'wine_gourd':
        propSvg = wrapSvg(`<g transform="translate(${cx}, ${cy-18}) rotate(14)">
          <rect x="-6" y="-56" width="12" height="14" rx="3" fill="#C9A26B" stroke="${st}" stroke-width="4"/>
          <circle cx="0" cy="-28" r="20" fill="#8C483A" stroke="${st}" stroke-width="5"/>
          <circle cx="0" cy="14" r="30" fill="#8C483A" stroke="${st}" stroke-width="5"/>
          <path d="M -18 -8 C -6 -4, 6 -4, 18 -8" fill="none" stroke="#B83228" stroke-width="5" stroke-linecap="round"/>
        </g>`);
        break;
      case 'folding_fan':
        propSvg = wrapSvg(`<g transform="translate(${cx}, ${cy}) rotate(22)">
          <path d="M 0 10 L -64 -76 C -24 -106, 24 -106, 64 -76 Z" fill="#F2EAD7" stroke="${st}" stroke-width="4.8" stroke-linejoin="round"/>
          <line x1="0" y1="10" x2="-32" y2="-90" stroke="${STROKE_DETAIL}" stroke-width="2.2"/>
          <line x1="0" y1="10" x2="0" y2="-96" stroke="${STROKE_DETAIL}" stroke-width="2.2"/>
          <line x1="0" y1="10" x2="32" y2="-90" stroke="${STROKE_DETAIL}" stroke-width="2.2"/>
        </g>`);
        break;
      default:
        break;
    }
  }

  return { grip, point, palm, hold, propSvg };
}

function compileCharacter(spec, outRoot) {
  const slug = spec.slug;
  const dir = path.join(outRoot, slug);
  const { hair = {} } = spec;
  const bald = (!hair.frontStyle || hair.frontStyle === 'none' || hair.frontStyle === 'bald_monk')
    && (!hair.backStyle || hair.backStyle === 'none')
    && !hair.customHairFrontSvg
    && !hair.customHairBackSvg;
  const g = getGeometry(spec.archetype || 'male', bald);
  const SKIN = spec.palette.skin || '#EEC0A2';
  const SKIN_SH = spec.palette.skinShadow || '#D4A186';
  const BLUSH = spec.palette.blush || (g.isPetite ? '#EA8D86' : '#E67A68');
  const blushEnabled = spec.face && spec.face.blushEnabled === false ? false : true;

  const s00 = wrapSvg(`<ellipse cx="256" cy="${g.shadowY}" rx="96" ry="18" fill="#2A1E17" opacity="0.23" filter="url(#blur-shadow)"/>`);
  const s01 = buildHairBack(spec, g);
  const s02 = buildTorso(spec, g);

  const [ex, ey, ew, eh] = g.earBox;
  const ny = g.noseY;
  const angularCheekLine = g.isAngular
    ? `<path d="M 228 318 C 232 340, 242 358, 254 370" fill="none" stroke="${STROKE_DETAIL}" stroke-width="2.4" stroke-linecap="round"/>`
    : '';
  const elderWrinkles = spec.archetype === 'elder'
    ? `<path d="M 254 246 C 276 242, 304 242, 326 246 M 262 255 C 280 252, 300 252, 318 255" fill="none" stroke="${STROKE_DETAIL}" stroke-width="2.2" stroke-linecap="round"/>`
    : '';

  const s03 = wrapSvg(`
    <g id="head_base">
      <g clip-path="url(#head-clip)">
        <path d="${g.headPathD}" fill="${SKIN}"/>
        <rect x="${ex}" y="${ey}" width="${ew}" height="${eh}" fill="${SKIN_SH}" opacity="0.44"/>
        <path d="${g.jawShadowD}" fill="${SKIN_SH}" opacity="0.60"/>
      </g>
      <path d="${g.headPathD}" fill="none" stroke="${g.strokeOuter}" stroke-width="${g.strokeW}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${g.earHookD}" fill="none" stroke="${STROKE_INNER}" stroke-width="3.1" stroke-linecap="round"/>
      ${angularCheekLine}
      ${elderWrinkles}
      <ellipse cx="305" cy="${ny+15}" rx="10" ry="12" fill="#DF967C" opacity="0.48" filter="url(#blur-shadow)"/>
      <path d="M 306 ${ny} C 309 ${ny+9}, 314 ${ny+16}, 315 ${ny+21} C 315 ${ny+25}, 308 ${ny+26}, 302 ${ny+25}"
            fill="none" stroke="${STROKE_INNER}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `, `<clipPath id="head-clip"><path d="${g.headPathD}"/></clipPath>`);

  const s04 = wrapSvg(`
    <g clip-path="url(#head-clip)">
      <rect x="140" y="175" width="235" height="130" fill="#5C5870" opacity="0.27" filter="url(#blur-blush)"/>
    </g>
  `, `<clipPath id="head-clip"><path d="${g.headPathD}"/></clipPath>`);

  const blushEllipses = blushEnabled
    ? g.blushPts.map(([bx, by, rx, ry]) => `<ellipse cx="${bx}" cy="${by}" rx="${rx}" ry="${ry}" fill="${BLUSH}"/>`).join('')
    : '';
  const s05 = wrapSvg(`
    <g clip-path="url(#head-clip)" opacity="0.35" filter="url(#blur-blush)">${blushEllipses}</g>
  `, `<clipPath id="head-clip"><path d="${g.headPathD}"/></clipPath>`);

  const s06 = buildHairFront(spec, g);
  const sBeard = buildBeard(spec, g);
  const { eyes, brows, mouths } = buildExpressions(spec, g);
  const hands = buildFloatingHandsAndProp(spec, g);

  const [sx, sy] = g.sweatPos;
  const fxSweat = wrapSvg(`<path d="M ${sx} ${sy} C ${sx} ${sy}, ${sx-9} ${sy+15}, ${sx-9} ${sy+22} C ${sx-9} ${sy+27}, ${sx-5} ${sy+31}, ${sx} ${sy+31} C ${sx+5} ${sy+31}, ${sx+9} ${sy+27}, ${sx+9} ${sy+22} C ${sx+9} ${sy+15}, ${sx} ${sy}, ${sx} ${sy} Z" fill="#D4EFFA" stroke="${STROKE_INNER}" stroke-width="3.0" stroke-linejoin="round"/>`);
  const [vx, vy] = g.veinPos;
  const fxVein = wrapSvg(`<g stroke="#B83228" stroke-width="4.1" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M ${vx} ${vy} Q ${vx+10} ${vy+10} ${vx} ${vy+20}"/>
    <path d="M ${vx+24} ${vy} Q ${vx+14} ${vy+10} ${vx+24} ${vy+20}"/>
    <path d="M ${vx+2} ${vy-2} Q ${vx+12} ${vy+8} ${vx+22} ${vy-2}"/>
    <path d="M ${vx+2} ${vy+22} Q ${vx+12} ${vy+12} ${vx+22} ${vy+22}"/>
  </g>`);

  const save = (rel, svg) => renderSvgToPng(svg, path.join(dir, rel), path.join(dir, 'svg', rel.replace(/\.png$/, '.svg')));
  save('base/00_ground_shadow.png', s00);
  save('base/01_hair_back.png', s01);
  save('base/02_torso_armless.png', s02);
  save('base/03_head_base.png', s03);
  save('fx_face/04_gloom_shadow.png', s04);
  save('base/05_blush_3pt.png', s05);
  save('base/06_hair_front_hat.png', s06);
  if (sBeard) save('base/08b_beard.png', sBeard);
  save('fx_face/fx_sweat.png', fxSweat);
  save('fx_face/fx_vein.png', fxVein);

  for (const [k, v] of Object.entries(eyes)) save(`expressions/eyes/eye_${k}.png`, v);
  for (const [k, v] of Object.entries(brows)) save(`expressions/brows/brow_${k}.png`, v);
  for (const [k, v] of Object.entries(mouths)) save(`expressions/mouths/mouth_${k}.png`, v);

  save('hands/hand_front_grip.png', hands.grip);
  save('hands/hand_front_point.png', hands.point);
  save('hands/hand_front_palm.png', hands.palm);
  save('hands/hand_front_hold.png', hands.hold);
  if (hands.propSvg) save(`hands/prop_${spec.prop.type || 'custom'}.png`, hands.propSvg);

  const defsCommon = `<clipPath id="torso-clip"><path d="${g.torsoD}"/></clipPath><clipPath id="head-clip"><path d="${g.headPathD}"/></clipPath>`;
  const actionExpr = (spec.prop && spec.prop.actionExpression) || 'neutral';
  const actionHand = hands.propSvg ? (stripInner(hands.propSvg) + stripInner(hands.grip)) : stripInner(hands.point);

  const presets = [
    ['01_binh_thuong.png', 'neutral',   0.35, false, false, false, false],
    ['02_vui.png',         'happy',     0.42, false, false, false, false],
    ['03_buon.png',        'sad',       0.14, false, false, false, false],
    ['04_gian.png',        'angry',     0.35, false, false, true,  false],
    ['05_ngac_nhien.png',  'surprised', 0.25, false, false, false, false],
    ['06_so_hai.png',      'fearful',   0.0,  true,  true,  false, false],
    ['07_thao_tac_dao_cu.png', actionExpr, 0.35, false, false, false, true],
  ];

  for (const [fname, st, bOp, useGloom, useSweat, useVein, useAct] of presets) {
    const blushLayer = (blushEnabled && bOp > 0)
      ? `<g clip-path="url(#head-clip)" opacity="${bOp}" filter="url(#blur-blush)">${blushEllipses}</g>`
      : '';
    const composed = wrapSvg(`
      ${stripInner(s00)}
      ${stripInner(s01)}
      ${stripInner(s02)}
      ${stripInner(s03)}
      ${useGloom ? stripInner(s04) : ''}
      ${blushLayer}
      ${stripInner(eyes[st])}
      ${sBeard ? stripInner(sBeard) : ''}
      ${stripInner(mouths[st])}
      ${stripInner(s06)}
      ${stripInner(brows[st])}
      ${useSweat ? stripInner(fxSweat) : ''}
      ${useVein ? stripInner(fxVein) : ''}
      ${useAct ? actionHand : ''}
    `, defsCommon);
    renderSvgToPng(composed, path.join(dir, 'expressions/presets', fname));
  }

  const [tx, ty, sc] = g.portraitOffset;
  const badgeW = Math.max(250, Math.min(330, spec.name.length * 24 + 60));
  const badgeX = Math.round((360 - badgeW) / 2);
  const portraitSvg = wrapSvg(`
    <circle cx="180" cy="168" r="142" fill="#EDE1CC"/>
    <g clip-path="url(#p-circle)">
      <g transform="translate(${tx}, ${ty}) scale(${sc})">
        ${stripInner(s01)}
        ${stripInner(s02)}
        ${stripInner(s03)}
        ${blushEnabled ? stripInner(s05) : ''}
        ${stripInner(eyes.neutral)}
        ${sBeard ? stripInner(sBeard) : ''}
        ${stripInner(mouths.neutral)}
        ${stripInner(s06)}
        ${stripInner(brows.neutral)}
      </g>
    </g>
    <circle cx="180" cy="168" r="142" fill="none" stroke="#822820" stroke-width="12"/>
    <circle cx="180" cy="168" r="148" fill="none" stroke="#392112" stroke-width="3.2"/>
    <circle cx="180" cy="168" r="136" fill="none" stroke="#392112" stroke-width="2.6"/>
    <rect x="${badgeX}" y="302" width="${badgeW}" height="68" rx="14" fill="#82291E" stroke="#392112" stroke-width="3"/>
    <text x="180" y="347" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="34" fill="#FFEAD0">${spec.name}</text>
  `, defsCommon + `<clipPath id="p-circle"><circle cx="180" cy="168" r="136"/></clipPath>`, 360, 420);
  renderSvgToPng(portraitSvg, path.join(dir, 'expressions/presets/08_chan_dung_tron.png'));

  const meta = {
    character: spec.name,
    slug,
    archetype: spec.archetype || 'male',
    artboard: { width: 512, height: 640, resolutionTarget: '1920x1080' },
    orientation: '3/4_right',
    armlessTorso: true,
    unifiedHeadHairBlock: true,
    proportions: { headPercent: g.headPercent, torsoPercent: g.torsoPercent },
    pivots: {
      groundShadow: [256, g.shadowY],
      torso: [256, g.shadowY - 6],
      headBase: [248, g.torsoTopY + 4],
      hairBack: [248, g.torsoTopY + 4],
      handFrontDefault: g.handPivot,
    },
    expressions: ['neutral', 'happy', 'sad', 'angry', 'surprised', 'fearful'],
    floatingHands: ['hand_front_grip', 'hand_front_point', 'hand_front_palm', 'hand_front_hold'],
  };
  fs.writeFileSync(path.join(dir, 'rig-metadata.json'), JSON.stringify(meta, null, 2), 'utf8');
  console.log(`[OK] Rendered character "${spec.name}" (${slug}) -> ${dir}`);
}

const args = parseArgs(process.argv);
const specData = JSON.parse(fs.readFileSync(args.spec, 'utf8'));
compileCharacter(specData, args.outDir);
