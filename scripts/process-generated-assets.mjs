import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import sharp from 'sharp';

const assets = [
  { path: 'public/assets/sprites/goblin.png', width: 120, height: 126, padding: 8 },
  { path: 'public/assets/sprites/goblin-title.png', width: 160, height: 184, padding: 10 },
  { path: 'public/assets/sprites/items/discount-ham.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/energy-drink.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/cheese-wheel.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/floor-cookie.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/premium-banana.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/mystery-meat.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/frozen-pizza.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/chips.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/wet-floor-sign.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/store-clerk.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/shopping-cart.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/mop-bucket.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/falling-cans.png', width: 128, height: 128, padding: 12 },
  { path: 'public/assets/sprites/items/freezer-puddle.png', width: 128, height: 128, padding: 12 },
];

const backupRoot = 'public/assets/source-originals';

function isWhiteBackground(data, index) {
  const r = data[index];
  const g = data[index + 1];
  const b = data[index + 2];
  const a = data[index + 3];
  const spread = Math.max(r, g, b) - Math.min(r, g, b);

  return a > 0 && r >= 238 && g >= 238 && b >= 238 && spread <= 18;
}

function removeBorderWhite({ data, width, height }) {
  const queue = [];
  const seen = new Uint8Array(width * height);

  const enqueue = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const pixel = y * width + x;
    if (seen[pixel]) return;

    const index = pixel * 4;
    if (!isWhiteBackground(data, index)) return;

    seen[pixel] = 1;
    queue.push(pixel);
  };

  for (let x = 0; x < width; x += 1) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }

  for (let y = 0; y < height; y += 1) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const pixel = queue[cursor];
    const x = pixel % width;
    const y = Math.floor(pixel / width);

    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  for (let pixel = 0; pixel < seen.length; pixel += 1) {
    if (!seen[pixel]) continue;
    const index = pixel * 4;
    data[index + 3] = 0;
  }

  return data;
}

async function processAsset(asset) {
  const backupPath = join(backupRoot, relative('public/assets', asset.path));
  if (!existsSync(backupPath)) {
    mkdirSync(dirname(backupPath), { recursive: true });
    copyFileSync(asset.path, backupPath);
  }

  const image = sharp(backupPath).ensureAlpha();
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const transparentData = removeBorderWhite({ data, width: info.width, height: info.height });

  const subject = await sharp(transparentData, {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  })
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
    .resize({
      width: asset.width - asset.padding * 2,
      height: asset.height - asset.padding * 2,
      fit: 'inside',
      kernel: sharp.kernel.lanczos3,
    })
    .png()
    .toBuffer();

  const subjectMeta = await sharp(subject).metadata();
  const left = Math.floor((asset.width - (subjectMeta.width ?? 0)) / 2);
  const top = Math.floor((asset.height - (subjectMeta.height ?? 0)) / 2);

  const output = await sharp({
    create: {
      width: asset.width,
      height: asset.height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: subject, left, top }])
    .png({
      compressionLevel: 9,
      palette: true,
      effort: 10,
    })
    .toBuffer();

  await sharp(output).toFile(asset.path);
  console.log(`${asset.path} -> ${asset.width}x${asset.height}`);
}

for (const asset of assets) {
  await processAsset(asset);
}
