import { copyFileSync, mkdirSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1048576;
const MAX_DIM = 1024;

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });

  const srcUrl = new URL('./entry.png', import.meta.url);
  const dstPath = join(outDir, 'entry.png');
  copyFileSync(srcUrl, dstPath);

  const size = statSync(srcUrl).size;
  if (size > MAX_BYTES) {
    console.error(`Warning: entry.png is ${size} bytes (limit ${MAX_BYTES})`);
  }

  const buf = readFileSync(srcUrl);
  const isPng = buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isJpeg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (!isPng && !isJpeg) {
    console.error('Warning: entry.png is neither PNG nor JPEG');
  } else if (isPng) {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width > MAX_DIM || height > MAX_DIM) {
      console.error(`Warning: entry.png is ${width}x${height} (limit ${MAX_DIM}x${MAX_DIM})`);
    }
  }
}

main();
