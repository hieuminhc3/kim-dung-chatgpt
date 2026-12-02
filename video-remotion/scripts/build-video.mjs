import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const manifest = JSON.parse(readFileSync('public/audio/voiceover/manifest.json', 'utf8'));
const wordTimings = JSON.parse(readFileSync('src/config/word-timings.json', 'utf8'));
const remotionCli = './node_modules/@remotion/cli/remotion-cli.js';
const entrypoint = 'src/index.ts';
const rawArgs = process.argv.slice(2);
const resume = rawArgs.includes('--resume');
const [mode = 'draft', selectedChapter] = rawArgs.filter((arg) => arg !== '--resume');
const chapters = manifest.chapters.filter((chapter) => !selectedChapter || chapter.chapterId === selectedChapter);

if (!['draft', 'stills', 'master', 'chapters'].includes(mode) || chapters.length === 0 ||
    (selectedChapter && ['master', 'chapters'].includes(mode))) {
  throw new Error('Cách dùng: build-video.mjs draft [ch00..ch08] | stills [ch00..ch08] | master [--resume] | chapters');
}

mkdirSync('out', { recursive: true });

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.status !== 0) {
    throw result.error ?? new Error(`${command} thoát với mã ${result.status ?? result.signal}`);
  }
}

function capture(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.status !== 0) {
    throw result.error ?? new Error(`${command}: ${result.stderr}`);
  }
  return result;
}

function runRemotion(args) {
  run(process.execPath, [remotionCli, ...args]);
}

function readMusicCredits() {
  const creditsPath = 'public/audio/bgm/CREDITS.md';
  if (!existsSync(creditsPath)) return '';
  const md = readFileSync(creditsPath, 'utf8');
  const blocks = [...md.matchAll(/```text\r?\n([\s\S]*?)```/g)].map((m) => m[1].trim()).filter(Boolean);
  return blocks.length ? `\n---\nMusic Credits:\n\n${blocks.join('\n\n')}\n` : '';
}

function writeChapters() {
  let frames = 0;
  const lines = manifest.chapters.map((chapter) => {
    const seconds = Math.floor(frames / manifest.fps);
    const time = [Math.floor(seconds / 60), seconds % 60].map((value) => String(value).padStart(2, '0')).join(':');
    frames += chapter.durationFrames;
    return `${time} ${chapter.title}`;
  });
  writeFileSync('out/youtube-chapters.txt', lines.join('\n') + '\n' + readMusicCredits(), 'utf8');
}

function isChapterComplete(filename, chapter) {
  if (!existsSync(filename)) return false;
  try {
    const probe = JSON.parse(capture('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', filename]).stdout);
    const video = probe.streams.find((stream) => stream.codec_type === 'video');
    const audio = probe.streams.find((stream) => stream.codec_type === 'audio');
    if (!video || !audio) return false;
    const [fpsNumerator, fpsDenominator] = video.r_frame_rate.split('/').map(Number);
    return video.width === 1920 && video.height === 1080 &&
      fpsNumerator / fpsDenominator === manifest.fps &&
      Number(video.nb_frames) === chapter.durationFrames &&
      Number(audio.sample_rate) === manifest.sampleRate;
  } catch {
    return false;
  }
}

function renderChapter(chapter) {
  const path = `out/${chapter.chapterId}`;
  if (resume && isChapterComplete(`${path}.mp4`, chapter)) {
    console.log(`Bỏ qua ${chapter.chapterId}.mp4 (đã hoàn thành đủ ${chapter.durationFrames} frames).`);
    return;
  }
  runRemotion([
    'render', entrypoint, chapter.compositionId, `${path}.tmp.mp4`,
    '--codec=h264', '--crf=15', '--pixel-format=yuv420p', '--color-space=bt709',
    '--x264-preset=slow', '--image-format=png',
    '--audio-codec=aac', '--audio-bitrate=256k', '--sample-rate=48000',
    '--for-seamless-aac-concatenation', '--concurrency=6', '--log=warn',
  ]);
  renameSync(`${path}.tmp.mp4`, `${path}.mp4`);
}

function verifyMaster(filename) {
  const probe = JSON.parse(capture('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', filename]).stdout);
  const video = probe.streams.find((stream) => stream.codec_type === 'video');
  const audio = probe.streams.find((stream) => stream.codec_type === 'audio');
  const [fpsNumerator, fpsDenominator] = video.r_frame_rate.split('/').map(Number);
  if (video.width !== 1920 || video.height !== 1080 || fpsNumerator / fpsDenominator !== manifest.fps ||
      Number(video.nb_frames) !== manifest.totalDurationFrames || Number(audio.sample_rate) !== manifest.sampleRate) {
    throw new Error('Thông số MP4 master lệch manifest.');
  }
  const { stderr } = capture('ffmpeg', [
    '-hide_banner', '-nostats', '-i', filename, '-map', '0:a:0', '-af',
    'ebur128=framelog=verbose:peak=true', '-f', 'null', '-',
  ]);
  const lufs = Number(stderr.match(/\bI:\s+(-?[\d.]+) LUFS/)?.[1]);
  const truePeak = Number(stderr.match(/\bPeak:\s+(-?[\d.]+) dBFS/)?.[1]);
  if (!Number.isFinite(lufs) || Math.abs(lufs + 16) > 1) {
    throw new Error(`Âm lượng master ${lufs} LUFS lệch dải -16 ± 1 LUFS.`);
  }
  writeFileSync('out/master-qc.json', JSON.stringify({
    width: video.width, height: video.height, fps: manifest.fps, sampleRate: Number(audio.sample_rate),
    frames: Number(video.nb_frames), lufs, truePeak,
  }, null, 2) + '\n');
}

const qcAnchors = {
  'SC-01': ['Năm 473 trước Công nguyên', 'hai ngàn giáp sĩ'],
  'SC-02': ['đỉnh Tuyết Sơn', 'Hồ Phỉ và Miêu Nhân Phượng'],
  'SC-03': ['Xin chào các bạn', 'mọi thứ lại vận hành ngược lại'],
  'SC-04': ['đôi câu đối kinh điển', 'giải mã tận gốc'],
  'SC-11': ['ba huynh đệ kết nghĩa', 'Hàng Long Thập Bát Chưởng'],
  'SC-19': ['Đêm Tương Dương', 'mười bốn trên mười tám chưởng'],
  'SC-26': ['Quỳ Hoa Bảo Điển', 'rửa tay gác kiếm'],
  'SC-31': ['Hồng Y Đại Pháo', 'vua Sùng Trinh'],
  'SC-38': ['Hai mươi bảy năm trước', 'năm ngày năm đêm'],
  'SC-39': ['Miêu Nhược Lan', 'Lưỡi đao của Hồ Phỉ vung lên'],
  'SC-42': ['Thuở ban đầu', 'tinh thần trọng nghĩa khinh sinh'],
};

function getQcFrame(scene, phrase) {
  const row = scene.utterances.findIndex(({ text }) => text.includes(phrase));
  if (row === -1) return undefined;
  const utterance = scene.utterances[row];
  const tokens = (text) => text.match(/\p{L}+|\d+(?:[.,/]\d+)*/gu) ?? [];
  const wordsBefore = tokens(utterance.text.slice(0, utterance.text.indexOf(phrase))).length;
  const timing = wordTimings[scene.sceneId]?.[row];
  const exact = timing?.text === utterance.text && timing.startFrame === utterance.startFrame &&
    timing.endFrame === utterance.endFrame ? timing.frames[wordsBefore] : null;
  const approx = Math.round(utterance.startFrame + (utterance.endFrame - utterance.startFrame) *
    wordsBefore / Math.max(1, tokens(utterance.text).length));
  return Math.min(scene.durationFrames - 1, (exact ?? approx) + 14);
}

function renderStills(chapter) {
  let chapterOffset = 0;
  const index = [];
  for (const sceneId of chapter.scenes) {
    const scene = manifest.scenes.find((item) => item.sceneId === sceneId);
    const anchors = qcAnchors[sceneId] ?? [];
    const sceneFrames = [0.26, 0.74].map((fraction, i) => {
      const anchor = anchors[i] && getQcFrame(scene, anchors[i]);
      return anchor || Math.floor(scene.durationFrames * fraction);
    });
    if (sceneFrames[0] === sceneFrames[1]) sceneFrames[1] = Math.min(scene.durationFrames - 1, sceneFrames[0] + 30);
    index.push(...sceneFrames.map((localFrame, i) => ({
      sceneId, localFrame, chapterFrame: chapterOffset + localFrame, file: `${sceneId}-${i + 1}.png`,
    })));
    chapterOffset += scene.durationFrames;
  }
  const dir = `out/qc/${chapter.chapterId}`;
  mkdirSync(dir, { recursive: true });
  const staging = mkdtempSync('out/qc/render-');
  try {
    runRemotion([
      'render', entrypoint, chapter.compositionId, staging, '--sequence', '--image-format=png',
      `--frames=${index.map(({ chapterFrame }) => chapterFrame).sort((a, b) => a - b).join(',')}`,
      '--concurrency=3', '--log=warn',
    ]);
    const stills = new Map(readdirSync(staging).map((file) => [Number(file.match(/\d+(?=\.png$)/)?.[0]), file]));
    for (const { chapterFrame, file } of index) {
      const image = stills.get(chapterFrame);
      if (!image) throw new Error(`Thiếu ảnh QC frame ${chapterFrame}`);
      renameSync(`${staging}/${image}`, `${dir}/${file}`);
    }
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
  for (const file of readdirSync(dir).filter((file) => /^element-\d+\.png$/.test(file))) {
    rmSync(`${dir}/${file}`);
  }
  writeFileSync(`${dir}/frames.json`, JSON.stringify(index, null, 2) + '\n');
}

if (!chapters.every((chapter) => chapter.isGenerated)) {
  throw new Error('Hãy sinh WAV đầy đủ cho các chương đã chọn.');
}

switch (mode) {
  case 'chapters':
    writeChapters();
    break;
  case 'stills':
    chapters.forEach(renderStills);
    break;
  case 'draft':
    chapters.forEach(renderChapter);
    break;
  case 'master': {
    chapters.forEach(renderChapter);
    const list = chapters.map((chapter) => (
      `file '${chapter.chapterId}.mp4'\nduration ${(chapter.durationFrames / manifest.fps).toFixed(6)}`
    ));
    writeFileSync('out/concat_list.txt', list.join('\n') + '\n');
    const output = 'out/kim-dung-2200-nam-1080p';
    run('ffmpeg', [
      '-y', '-hide_banner', '-f', 'concat', '-safe', '0', '-i', 'out/concat_list.txt',
      '-c', 'copy', '-movflags', '+faststart', `${output}.tmp.mp4`,
    ]);
    verifyMaster(`${output}.tmp.mp4`);
    renameSync(`${output}.tmp.mp4`, `${output}.mp4`);
    writeChapters();
    break;
  }
}
