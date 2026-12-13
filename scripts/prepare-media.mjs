import { spawnSync } from 'node:child_process';
import { mkdirSync, existsSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';

const [variant, input, outputDir = 'public/media'] = process.argv.slice(2);
const profiles = { desktop: { w: 1280, h: 720, rate: 1900, budget: 4_000_000 }, mobile: { w: 540, h: 960, rate: 850, budget: 2_000_000 } };
const profile = profiles[variant];
if (!Object.hasOwn(profiles, variant ?? '') || !input) {
  console.error('Usage: node scripts/prepare-media.mjs desktop|mobile input.mp4 [output-directory]');
  process.exit(1);
}
function run(program, args) {
  const result = spawnSync(program, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (result.error || result.status !== 0) throw new Error(`${program}: ${result.error?.message ?? result.stderr}`);
  return result.stdout;
}
try {
  const source = resolve(input);
  if (!existsSync(source)) throw new Error('Input file not found');
  const info = JSON.parse(run('ffprobe', ['-v','error','-show_streams','-show_format','-of','json',source]));
  const stream = info.streams.find(s => s.codec_type === 'video');
  const duration = Number(info.format.duration);
  if (!stream || !Number.isFinite(duration) || duration < 1 || duration > 12.05) throw new Error('Use an edited video between 1 and 12 seconds.');
  const targetRatio = profile.w / profile.h;
  const rotation = Number(stream.side_data_list?.find(s => s.rotation !== undefined)?.rotation ?? 0);
  const ratio = Math.abs(rotation) % 180 === 90 ? stream.height / stream.width : stream.width / stream.height;
  if (!Number.isFinite(ratio) || Math.abs(ratio / targetRatio - 1) > .08) throw new Error('Export the correct aspect ratio in your editor before encoding.');
  const dir = resolve(outputDir);
  const outputs = ['mp4','webm'].map(ext => join(dir, `hero-${variant}.${ext}`));
  if (outputs.some(existsSync)) throw new Error('Output exists; move previous exports before retrying.');
  mkdirSync(dir, { recursive: true });
  const filter = `scale=${profile.w}:${profile.h}:force_original_aspect_ratio=increase,crop=${profile.w}:${profile.h},setsar=1,fps=24`;
  const common = ['-hide_banner','-loglevel','error','-n','-i',source,'-map','0:v:0','-an','-vf',filter,'-pix_fmt','yuv420p','-b:v',`${profile.rate}k`];
  run('ffmpeg', [...common,'-c:v','libx264','-preset','medium','-maxrate',`${profile.rate}k`,'-bufsize',`${profile.rate*2}k`,'-movflags','+faststart',outputs[0]]);
  run('ffmpeg', [...common,'-c:v','libvpx-vp9','-deadline','good','-cpu-used','4','-maxrate',`${profile.rate}k`,'-bufsize',`${profile.rate*2}k`,outputs[1]]);
  for (const path of outputs) {
    const bytes = statSync(path).size;
    console.log(`${path}: ${(bytes / 1e6).toFixed(2)} MB`);
    if (bytes > profile.budget) throw new Error('Budget exceeded; lower the bitrate before publishing.');
  }
  console.log('Export complete. Review both files before enabling them in src/data/media.ts.');
} catch (error) { console.error(error.message); process.exitCode = 1; }
