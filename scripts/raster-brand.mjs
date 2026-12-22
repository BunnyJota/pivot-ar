import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svg = readFileSync(join(root, 'assets/brand/icon.svg'));
const outDir = join(root, 'assets/images');
mkdirSync(outDir, { recursive: true });

function raster(size) {
  return new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
}

function write(path, bytes) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, bytes);
}

write(join(outDir, 'icon.png'), raster(1024));
write(join(outDir, 'android-icon-foreground.png'), raster(432));
write(join(outDir, 'android-icon-monochrome.png'), raster(432));
write(join(outDir, 'splash-icon.png'), raster(256));

const densities = [
  ['mdpi', 48, 108],
  ['hdpi', 72, 162],
  ['xhdpi', 96, 216],
  ['xxhdpi', 144, 324],
  ['xxxhdpi', 192, 432],
];

const res = join(root, 'android/app/src/main/res');
for (const [bucket, launcher, foreground] of densities) {
  const mipmap = join(res, `mipmap-${bucket}`);
  const mark = raster(launcher);
  const fg = raster(foreground);
  write(join(mipmap, 'ic_launcher.png'), mark);
  write(join(mipmap, 'ic_launcher_round.png'), mark);
  write(join(mipmap, 'ic_launcher_foreground.png'), fg);
  write(join(mipmap, 'ic_launcher_monochrome.png'), fg);
  write(join(res, `drawable-${bucket}/splashscreen_logo.png`), raster(Math.round(launcher * 1.4)));
}

console.log('wrote brand rasters for Expo and Android');
