import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const outDir = 'public/assets';
const T = [0, 0, 0, 0];

const palette = {
  outline: '#15191a',
  black: '#10140f',
  white: '#f8ffe8',
  cream: '#fff2b8',
  green: '#70c23f',
  greenDark: '#3d8d30',
  greenLight: '#b8f36a',
  pink: '#f08aa3',
  pinkDark: '#b95a73',
  red: '#d94b4b',
  redDark: '#8f2734',
  yellow: '#ffd84d',
  yellowLight: '#fff07a',
  orange: '#ef8432',
  brown: '#8b5a2b',
  tan: '#d99a52',
  blue: '#4bb7e6',
  blueDark: '#286fa8',
  gray: '#9aa3ad',
  grayDark: '#59636f',
  purple: '#8b5cf6',
  floorA: '#73854d',
  floorB: '#82935a',
  floorDark: '#43512f',
  shelf: '#8a5529',
  shelfDark: '#392719',
  shelfLight: '#bf7a34',
};

function parseColor(color) {
  if (Array.isArray(color)) return color;
  const value = Number.parseInt(color.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255, 255];
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  const crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function writePng(path, width, height, pixels) {
  const scanlines = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    scanlines[rowStart] = 0;
    scanlines.set(pixels.slice(y * width * 4, (y + 1) * width * 4), rowStart + 1);
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;

  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(
    path,
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk('IHDR', header),
      chunk('IDAT', deflateSync(scanlines)),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  );
}

function makeCanvas(width, height, bg = T) {
  const pixels = new Uint8Array(width * height * 4);
  const color = parseColor(bg);
  for (let i = 0; i < width * height; i += 1) pixels.set(color, i * 4);

  const set = (x, y, fill) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    pixels.set(parseColor(fill), (Math.floor(y) * width + Math.floor(x)) * 4);
  };

  const rect = (x, y, w, h, fill) => {
    for (let yy = y; yy < y + h; yy += 1) {
      for (let xx = x; xx < x + w; xx += 1) set(xx, yy, fill);
    }
  };

  const ellipse = (cx, cy, rx, ry, fill) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y += 1) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x += 1) {
        if (((x - cx) ** 2) / rx ** 2 + ((y - cy) ** 2) / ry ** 2 <= 1) set(x, y, fill);
      }
    }
  };

  const line = (x0, y0, x1, y1, fill) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i += 1) {
      set(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), fill);
    }
  };

  const tri = (ax, ay, bx, by, cx, cy, fill) => {
    const minX = Math.floor(Math.min(ax, bx, cx));
    const maxX = Math.ceil(Math.max(ax, bx, cx));
    const minY = Math.floor(Math.min(ay, by, cy));
    const maxY = Math.ceil(Math.max(ay, by, cy));
    const area = Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay));
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const a1 = Math.abs((ax - x) * (by - y) - (bx - x) * (ay - y));
        const a2 = Math.abs((bx - x) * (cy - y) - (cx - x) * (by - y));
        const a3 = Math.abs((cx - x) * (ay - y) - (ax - x) * (cy - y));
        if (Math.abs(area - a1 - a2 - a3) < 0.5) set(x, y, fill);
      }
    }
  };

  return { pixels, set, rect, ellipse, line, tri, width, height };
}

function saveScaled(path, low, scale) {
  const high = new Uint8Array(low.width * scale * low.height * scale * 4);
  const highWidth = low.width * scale;

  for (let y = 0; y < low.height; y += 1) {
    for (let x = 0; x < low.width; x += 1) {
      const source = low.pixels.slice((y * low.width + x) * 4, (y * low.width + x) * 4 + 4);
      for (let yy = 0; yy < scale; yy += 1) {
        for (let xx = 0; xx < scale; xx += 1) {
          high.set(source, ((y * scale + yy) * highWidth + x * scale + xx) * 4);
        }
      }
    }
  }

  writePng(path, low.width * scale, low.height * scale, high);
}

function makeGoblin(path, title = false) {
  const c = makeCanvas(40, title ? 46 : 42);
  const y = title ? 4 : 0;

  c.ellipse(20, 37 + y, 14, 3, [0, 0, 0, 80]);
  c.rect(12, 25 + y, 16, 10, palette.brown);
  c.rect(14, 27 + y, 12, 7, '#d6a15d');
  c.rect(17, 25 + y, 6, 2, palette.yellow);
  c.tri(3, 15 + y, 13, 10 + y, 10, 23 + y, palette.outline);
  c.tri(37, 15 + y, 27, 10 + y, 30, 23 + y, palette.outline);
  c.tri(6, 16 + y, 13, 13 + y, 10, 21 + y, palette.green);
  c.tri(34, 16 + y, 27, 13 + y, 30, 21 + y, palette.green);
  c.ellipse(20, 18 + y, 13, 14, palette.outline);
  c.ellipse(20, 18 + y, 11, 12, palette.green);
  c.rect(10, 12 + y, 8, 3, palette.greenDark);
  c.rect(22, 12 + y, 8, 3, palette.greenDark);
  c.ellipse(15, 18 + y, 5, 6, palette.white);
  c.ellipse(25, 18 + y, 5, 6, palette.white);
  c.rect(15, 18 + y, 3, 3, palette.black);
  c.rect(22, 18 + y, 3, 3, palette.black);
  c.rect(13, 27 + y, 14, 4, palette.black);
  c.rect(15, 27 + y, 2, 3, palette.white);
  c.rect(20, 27 + y, 2, 3, palette.white);
  c.rect(26, 27 + y, 2, 3, palette.white);
  c.rect(28, 5 + y, 5, 5, palette.yellow);
  c.rect(31, 2 + y, 2, 4, palette.yellowLight);
  c.rect(6, 32 + y, 7, 4, palette.greenDark);
  c.rect(27, 32 + y, 7, 4, palette.greenDark);

  saveScaled(path, c, title ? 4 : 3);
}

function makeBackground(path) {
  const c = makeCanvas(195, 422, palette.floorA);
  c.rect(0, 0, 195, 32, '#0e1511');
  c.rect(0, 392, 195, 30, '#0e1511');
  c.rect(0, 32, 33, 360, palette.shelfDark);
  c.rect(162, 32, 33, 360, palette.shelfDark);
  c.rect(36, 34, 123, 358, palette.floorB);
  c.rect(38, 36, 39, 354, palette.floorA);
  c.rect(79, 36, 37, 354, palette.floorB);
  c.rect(118, 36, 39, 354, palette.floorA);
  c.rect(76, 36, 2, 354, palette.floorDark);
  c.rect(116, 36, 2, 354, palette.floorDark);
  c.rect(34, 32, 4, 360, '#213a22');
  c.rect(157, 32, 4, 360, '#213a22');

  for (let y = 58; y < 382; y += 44) {
    c.rect(39, y, 118, 5, '#cfc36c');
    c.rect(40, y, 28, 5, '#f3e982');
    c.rect(83, y, 18, 5, '#f3e982');
    c.rect(129, y, 24, 5, '#f3e982');
  }

  for (let i = 0; i < 260; i += 1) {
    const x = 42 + ((i * 37) % 110);
    const y = 45 + ((i * 53) % 330);
    c.set(x, y, i % 3 === 0 ? '#6f7f4d' : '#91a766');
  }

  for (let y = 40; y < 370; y += 43) {
    c.rect(2, y, 28, 4, palette.shelfLight);
    c.rect(2, y + 4, 28, 11, palette.shelf);
    c.rect(165, y + 11, 28, 4, palette.shelfLight);
    c.rect(165, y + 15, 28, 11, palette.shelf);
    c.rect(6, y + 17, 7, 13, palette.red);
    c.rect(15, y + 17, 8, 13, palette.orange);
    c.rect(24, y + 17, 4, 13, palette.greenLight);
    c.rect(169, y + 28, 7, 13, palette.blue);
    c.rect(178, y + 28, 8, 13, palette.yellow);
    c.rect(188, y + 28, 3, 13, palette.purple);
  }

  saveScaled(path, c, 2);
}

function itemCanvas() {
  return makeCanvas(32, 32);
}

const itemMakers = {
  'discount-ham': (c) => {
    c.ellipse(16, 18, 13, 10, palette.outline);
    c.ellipse(15, 17, 11, 8, palette.pink);
    c.ellipse(13, 15, 5, 3, '#ffc1cf');
    c.rect(22, 15, 6, 6, palette.cream);
    c.rect(23, 16, 4, 4, palette.white);
    c.rect(7, 13, 8, 2, palette.pinkDark);
    c.rect(9, 22, 10, 2, palette.pinkDark);
  },
  'energy-drink': (c) => {
    c.rect(10, 4, 13, 25, palette.outline);
    c.rect(12, 6, 9, 21, palette.blue);
    c.rect(13, 7, 7, 4, palette.white);
    c.rect(13, 23, 7, 2, palette.blueDark);
    c.line(18, 12, 14, 18, palette.yellow);
    c.line(14, 18, 19, 18, palette.yellow);
    c.line(19, 18, 13, 26, palette.yellow);
  },
  'cheese-wheel': (c) => {
    c.ellipse(16, 17, 11, 9, palette.outline);
    c.ellipse(16, 16, 9, 7, palette.yellow);
    c.rect(11, 13, 2, 2, palette.orange);
    c.rect(18, 17, 3, 2, palette.orange);
    c.rect(15, 21, 2, 2, palette.orange);
  },
  'floor-cookie': (c) => {
    c.ellipse(16, 16, 10, 10, palette.outline);
    c.ellipse(16, 16, 8, 8, palette.tan);
    c.rect(11, 13, 2, 2, palette.brown);
    c.rect(18, 12, 2, 2, palette.brown);
    c.rect(15, 19, 2, 2, palette.brown);
    c.rect(20, 20, 2, 2, palette.brown);
  },
  'premium-banana': (c) => {
    c.ellipse(16, 18, 13, 9, palette.outline);
    c.ellipse(16, 14, 10, 5, T);
    c.line(7, 21, 11, 25, palette.brown);
    c.line(11, 25, 23, 22, palette.yellow);
    c.line(23, 22, 27, 14, palette.yellow);
    c.line(10, 23, 22, 19, palette.yellowLight);
    c.line(13, 25, 25, 20, palette.orange);
    c.rect(25, 12, 2, 3, palette.brown);
  },
  'mystery-meat': (c) => {
    c.ellipse(16, 17, 10, 8, palette.outline);
    c.ellipse(15, 16, 8, 6, palette.redDark);
    c.rect(19, 16, 6, 4, palette.purple);
    c.rect(9, 13, 4, 2, palette.pink);
    c.rect(14, 20, 5, 2, palette.pinkDark);
  },
  'frozen-pizza': (c) => {
    c.ellipse(16, 16, 11, 11, palette.outline);
    c.ellipse(16, 16, 9, 9, palette.orange);
    c.rect(10, 12, 3, 3, palette.red);
    c.rect(18, 11, 3, 3, palette.red);
    c.rect(16, 20, 3, 3, palette.red);
    c.rect(21, 17, 3, 2, palette.yellowLight);
  },
  chips: (c) => {
    c.rect(8, 5, 17, 24, palette.outline);
    c.rect(10, 7, 13, 20, '#d5dc35');
    c.rect(11, 9, 11, 4, palette.yellowLight);
    c.rect(12, 17, 8, 6, palette.orange);
    c.rect(15, 18, 4, 4, palette.yellowLight);
    c.rect(10, 25, 13, 2, '#9ca61f');
  },
  'wet-floor-sign': (c) => {
    c.tri(16, 4, 5, 28, 27, 28, palette.outline);
    c.tri(16, 7, 8, 26, 24, 26, palette.yellow);
    c.rect(15, 12, 2, 8, palette.black);
    c.rect(15, 22, 2, 2, palette.black);
  },
  'store-clerk': (c) => {
    c.ellipse(16, 15, 10, 11, palette.outline);
    c.ellipse(16, 15, 8, 9, '#e7b17b');
    c.rect(8, 7, 16, 4, palette.blueDark);
    c.rect(9, 13, 5, 2, palette.black);
    c.rect(19, 13, 5, 2, palette.black);
    c.rect(7, 11, 7, 2, palette.redDark);
    c.rect(19, 11, 7, 2, palette.redDark);
    c.rect(12, 21, 9, 2, palette.redDark);
    c.rect(8, 25, 16, 4, palette.blue);
  },
  'shopping-cart': (c) => {
    c.line(8, 11, 24, 11, palette.outline);
    c.line(10, 12, 13, 22, palette.gray);
    c.line(24, 12, 21, 22, palette.gray);
    c.rect(12, 14, 11, 7, palette.gray);
    c.line(6, 8, 9, 12, palette.outline);
    c.ellipse(12, 25, 3, 3, palette.outline);
    c.ellipse(23, 25, 3, 3, palette.outline);
    c.ellipse(12, 25, 1, 1, palette.white);
    c.ellipse(23, 25, 1, 1, palette.white);
  },
  'mop-bucket': (c) => {
    c.rect(9, 12, 15, 12, palette.outline);
    c.rect(11, 14, 11, 8, palette.blue);
    c.line(10, 12, 5, 6, palette.tan);
    c.line(22, 12, 27, 6, palette.tan);
    c.rect(13, 24, 3, 3, palette.grayDark);
    c.rect(19, 24, 3, 3, palette.grayDark);
  },
  'falling-cans': (c) => {
    c.rect(8, 8, 8, 12, palette.outline);
    c.rect(10, 9, 4, 10, palette.gray);
    c.rect(18, 13, 8, 12, palette.outline);
    c.rect(20, 14, 4, 10, palette.blue);
    c.rect(11, 11, 3, 2, palette.red);
    c.rect(21, 17, 3, 2, palette.white);
  },
  'freezer-puddle': (c) => {
    c.ellipse(16, 21, 12, 6, palette.outline);
    c.ellipse(16, 20, 10, 4, '#8ee8ff');
    c.rect(10, 14, 3, 3, palette.white);
    c.rect(20, 13, 2, 5, palette.white);
    c.line(12, 21, 20, 19, palette.blue);
  },
};

function makeItem(id) {
  const c = itemCanvas();
  itemMakers[id](c);
  saveScaled(join(outDir, 'sprites', 'items', `${id}.png`), c, 4);
}

makeBackground(join(outDir, 'backgrounds', 'grocery-lanes.png'));
makeGoblin(join(outDir, 'sprites', 'goblin.png'));
makeGoblin(join(outDir, 'sprites', 'goblin-title.png'), true);

for (const id of Object.keys(itemMakers)) makeItem(id);
