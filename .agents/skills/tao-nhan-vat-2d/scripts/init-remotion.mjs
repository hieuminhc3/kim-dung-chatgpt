#!/usr/bin/env node
/**
 * Bootstrap a complete, self-contained Remotion 4.x character animation workspace
 * from scratch in a blank project (no pre-existing files or directories required).
 *
 * Usage:
 *   node init-remotion.mjs [--project video-remotion] [--slug <char-slug>] [--archetype male] [--prop heavy_iron_sword] [--no-install]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..');
const RESOURCES_DIR = path.join(SKILL_ROOT, 'resources');

function parseArgs(argv) {
  const out = {
    project: path.resolve(process.cwd(), 'video-remotion'),
    slug: null,
    archetype: 'male',
    prop: '',
    install: true,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--project' && argv[i + 1]) out.project = path.resolve(process.cwd(), argv[++i]);
    else if (a === '--slug' && argv[i + 1]) out.slug = argv[++i];
    else if (a === '--archetype' && argv[i + 1]) out.archetype = argv[++i];
    else if (a === '--prop' && argv[i + 1]) out.prop = argv[++i];
    else if (a === '--no-install') out.install = false;
  }
  return out;
}

function writeIfMissing(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  try {
    fs.writeFileSync(filePath, content, { encoding: 'utf8', flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
}

function checkResourceLink(targetAbs, linkAbs) {
  const existing = fs.lstatSync(linkAbs, { throwIfNoEntry: false });
  if (!existing) return false;

  if (existing.isSymbolicLink()) {
    const destination = path.resolve(path.dirname(linkAbs), fs.readlinkSync(linkAbs));
    if (destination === targetAbs) return true;
  }

  throw new Error(`Cannot initialize over existing resource path: ${linkAbs}. Expected a link to ${targetAbs}.`);
}

function createResourceLink(targetAbs, linkAbs) {
  fs.mkdirSync(path.dirname(linkAbs), { recursive: true });
  const relTarget = path.relative(path.dirname(linkAbs), targetAbs);
  const type = process.platform === 'win32' ? 'junction' : 'dir';
  fs.symlinkSync(process.platform === 'win32' ? targetAbs : relTarget, linkAbs, type);
}

function detectFirstCharacter(nhanVatRoot) {
  if (!fs.existsSync(nhanVatRoot)) return null;
  for (const entry of fs.readdirSync(nhanVatRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const metaPath = path.join(nhanVatRoot, entry.name, 'rig-metadata.json');
    if (fs.existsSync(metaPath)) {
      try {
        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
        const handsDir = path.join(nhanVatRoot, entry.name, 'hands');
        let prop = '';
        if (fs.existsSync(handsDir)) {
          const propFile = fs
            .readdirSync(handsDir)
            .find((f) => f.startsWith('prop_') && f.endsWith('.png'));
          if (propFile) prop = propFile.replace(/^prop_/, '').replace(/\.png$/, '');
        }
        return {
          slug: meta.slug || entry.name,
          name: meta.character || entry.name,
          archetype: meta.archetype || 'male',
          prop,
        };
      } catch {
        return { slug: entry.name, name: entry.name, archetype: 'male', prop: '' };
      }
    }
  }
  return null;
}

function main() {
  const args = parseArgs(process.argv);
  const projectDir = args.project;
  const workspaceRoot = path.dirname(projectDir);
  const nhanVatRoot = path.join(workspaceRoot, 'nhan-vat');
  const boiCanhRoot = path.join(workspaceRoot, 'boi-canh');

  // Check both resource paths before creating any files or links.
  const links = [
    [nhanVatRoot, path.join(projectDir, 'public', 'nhan-vat')],
    [boiCanhRoot, path.join(projectDir, 'public', 'boi-canh')],
  ];
  const missingLinks = links.filter(([target, link]) => !checkResourceLink(target, link));
  for (const [target] of links) fs.mkdirSync(target, { recursive: true });
  for (const [target, link] of missingLinks) createResourceLink(target, link);

  // 2. Copy canonical animation templates from skill resources
  const copies = [
    ['characterAnimations.template.ts', path.join('src', 'config', 'characterAnimations.ts')],
    ['CharacterRig.template.tsx', path.join('src', 'components', 'CharacterRig.tsx')],
    ['WeaponClashFX.template.tsx', path.join('src', 'components', 'WeaponClashFX.tsx')],
  ];
  for (const [srcName, dstRel] of copies) {
    const srcPath = path.join(RESOURCES_DIR, srcName);
    const dstPath = path.join(projectDir, dstRel);
    fs.mkdirSync(path.dirname(dstPath), { recursive: true });
    try {
      fs.copyFileSync(srcPath, dstPath, fs.constants.COPYFILE_EXCL);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }

  // 3. Create package.json, tsconfig.json, remotion.config.ts, src/index.ts
  writeIfMissing(
    path.join(projectDir, 'package.json'),
    JSON.stringify(
      {
        name: 'character-2d-remotion',
        version: '1.0.0',
        private: true,
        scripts: {
          studio: 'remotion studio src/index.ts',
          typecheck: 'tsc --noEmit',
          'render:preview':
            'remotion render src/index.ts CharacterStatePreview out/character-state-preview.mp4 --codec=h264 --crf=18',
        },
        dependencies: {
          '@remotion/cli': '^4.0.280',
          react: '^18.3.1',
          'react-dom': '^18.3.1',
          remotion: '^4.0.280',
        },
        devDependencies: {
          '@types/react': '^18.3.18',
          typescript: '^5.7.3',
        },
      },
      null,
      2
    ) + '\n'
  );

  writeIfMissing(
    path.join(projectDir, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
          resolveJsonModule: true,
          noEmit: true,
        },
        include: ['src'],
      },
      null,
      2
    ) + '\n'
  );

  writeIfMissing(
    path.join(projectDir, 'remotion.config.ts'),
    `import { Config } from '@remotion/cli/config';\n\nConfig.setVideoImageFormat('png');\nConfig.setOverwriteOutput(true);\n`
  );

  writeIfMissing(
    path.join(projectDir, 'src', 'index.ts'),
    `import { registerRoot } from 'remotion';\nimport { RemotionRoot } from './Root';\n\nregisterRoot(RemotionRoot);\n`
  );

  // 4. Create a generic, self-contained CharacterStatePreview composition for ANY character slug
  const detected = detectFirstCharacter(nhanVatRoot);
  const previewSlug = args.slug || detected?.slug || 'nhan-vat-mau';
  const previewName = detected?.name || previewSlug;
  const previewArch = args.slug ? args.archetype : detected?.archetype || args.archetype;
  const previewProp = args.prop || detected?.prop || '';

  const previewComp = `import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { CharacterRig } from '../components/CharacterRig';
import {
  EXPRESSION_ANIM_SPECS,
  type ActionState,
  type CharacterArchetype,
  type ExpressionState,
} from '../config/characterAnimations';

export interface PreviewSegment {
  title: string;
  durationFrames: number;
  expression: ExpressionState;
  action: ActionState;
}

export const PREVIEW_SEGMENTS: PreviewSegment[] = [
  { title: '01. Xuất hiện', durationFrames: 60, expression: 'neutral', action: 'enter' },
  { title: '02. Đứng thở', durationFrames: 60, expression: 'neutral', action: 'idle' },
  { title: '03. Nhép môi', durationFrames: 60, expression: 'happy', action: 'talk' },
  { title: '04. Chỉ tay', durationFrames: 60, expression: 'neutral', action: 'point' },
  { title: '05. Vẫy tay', durationFrames: 60, expression: 'happy', action: 'wave' },
  { title: '06. Nâng tay', durationFrames: 60, expression: 'neutral', action: 'hold' },
  { title: '07. Đi bộ', durationFrames: 60, expression: 'neutral', action: 'walk' },
  { title: '08. Nhún bước', durationFrames: 60, expression: 'happy', action: 'walk_hop' },
  { title: '09. Gật đầu', durationFrames: 60, expression: 'happy', action: 'nod' },
  { title: '10. Lắc đầu', durationFrames: 60, expression: 'sad', action: 'shake_head' },
  { title: '11. Giật mình', durationFrames: 60, expression: 'surprised', action: 'startle' },
  { title: '12. Run rẩy', durationFrames: 60, expression: 'fearful', action: 'shiver' },
  { title: '13. Vung đạo cụ', durationFrames: 60, expression: 'angry', action: 'prop_swing' },
  { title: '14. Giật lùi', durationFrames: 60, expression: 'fearful', action: 'hit_recoil' },
  { title: '15. Rời sân khấu', durationFrames: 60, expression: 'neutral', action: 'exit' },
];

export const PREVIEW_TOTAL_FRAMES = PREVIEW_SEGMENTS.reduce(
  (sum, s) => sum + s.durationFrames,
  0
);

export const CharacterStatePreview: React.FC<{
  slug?: string;
  displayName?: string;
  archetype?: CharacterArchetype;
  propType?: string;
}> = ({
  slug = '${previewSlug}',
  displayName = '${previewName}',
  archetype = '${previewArch}',
  propType = '${previewProp}',
}) => {
  const frame = useCurrentFrame();
  let cursor = 0;
  const timed = PREVIEW_SEGMENTS.map((seg) => {
    const start = cursor;
    cursor += seg.durationFrames;
    return { ...seg, start };
  });
  const active =
    timed.find((s) => frame >= s.start && frame < s.start + s.durationFrames) ??
    timed[timed.length - 1];

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #F3E9D4 0%, #E7D8BA 68%, #D6C39E 68.3%, #CBB58D 100%)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 734,
          left: 0,
          right: 0,
          height: 4,
          backgroundColor: '#6D4B33',
          opacity: 0.45,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 80,
          right: 80,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '18px 28px',
          borderRadius: 16,
          backgroundColor: 'rgba(62, 29, 16, 0.92)',
          border: '3px solid #D4A96A',
          color: '#FBF1DF',
        }}
      >
        <div>
          <div style={{ fontSize: 30, fontWeight: 800, color: '#FFE2B3' }}>
            {displayName} — {active.title}
          </div>
          <div style={{ fontSize: 19, marginTop: 4, color: '#EAE0CC' }}>
            {EXPRESSION_ANIM_SPECS[active.expression].labelVi} ·{' '}
            {active.action}
          </div>
        </div>
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
            fontFamily: 'ui-monospace, Menlo, monospace',
            color: '#FFD796',
          }}
        >
          KHUNG {String(frame + 1).padStart(3, '0')} / {PREVIEW_TOTAL_FRAMES}
        </div>
      </div>

      {timed.map((seg) => (
        <Sequence key={seg.title} from={seg.start} durationInFrames={seg.durationFrames}>
          <CharacterRig
            slug={slug}
            archetype={archetype}
            x={960}
            yStand={925}
            scale={1.15}
            expression={seg.expression}
            action={seg.action}
            propType={propType || undefined}
            stateDurationFrames={seg.action === 'exit' ? seg.durationFrames - 4 : seg.durationFrames}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
`;

  writeIfMissing(
    path.join(projectDir, 'src', 'compositions', 'CharacterStatePreview.tsx'),
    previewComp
  );

  writeIfMissing(
    path.join(projectDir, 'src', 'Root.tsx'),
    `import React from 'react';
import { Composition } from 'remotion';
import {
  CharacterStatePreview,
  PREVIEW_TOTAL_FRAMES,
} from './compositions/CharacterStatePreview';
import { DEFAULT_FPS } from './config/characterAnimations';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CharacterStatePreview"
        component={CharacterStatePreview}
        durationInFrames={PREVIEW_TOTAL_FRAMES}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
`
  );

  if (args.install && !fs.existsSync(path.join(projectDir, 'node_modules'))) {
    console.log(`Installing Remotion dependencies in ${projectDir}...`);
    execSync('npm install --no-audit --no-fund', { cwd: projectDir, stdio: 'inherit' });
  }

  console.log(
    `[OK] Bootstrapped Remotion workspace -> ${projectDir} (preview character: "${previewSlug}")`
  );
}

main();
