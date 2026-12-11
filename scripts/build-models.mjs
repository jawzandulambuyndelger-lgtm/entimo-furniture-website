import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const candidates = [
  process.env.BLENDER_BIN,
  'C:/Program Files/Blender Foundation/Blender 4.5/blender.exe',
  '/Applications/Blender.app/Contents/MacOS/Blender',
  '/usr/bin/blender',
].filter(Boolean);
const executable = candidates.find((file) => fs.existsSync(file));
if (!executable) throw new Error('Blender 4.5+ is required. Set BLENDER_BIN to its executable.');
fs.mkdirSync('artifacts', { recursive: true });
const log = fs.createWriteStream('artifacts/blender-build.log');
const child = spawn(
  executable,
  [
    '--background',
    '--factory-startup',
    '--python',
    path.resolve('scripts/blender/build_furniture.py'),
    '--',
    ...process.argv.slice(2),
  ],
  { windowsHide: true },
);
let pending = '';
child.stdout.on('data', (data) => {
  log.write(data);
  pending += data.toString();
  const lines = pending.split(/\r?\n/);
  pending = lines.pop() || '';
  for (const line of lines)
    if (line.includes('Saved as') || line.startsWith('DEMONSTRATION_MODEL_REPORT'))
      console.log(line);
});
child.stderr.on('data', (data) => log.write(data));
child.on('error', (error) => {
  log.end();
  console.error(error.message);
  process.exitCode = 1;
});
child.on('close', (code) => {
  log.end();
  if (code) {
    console.error('Blender export failed. See artifacts/blender-build.log.');
    process.exitCode = code;
  } else console.log('Blender demonstration GLBs and source files are ready.');
});
