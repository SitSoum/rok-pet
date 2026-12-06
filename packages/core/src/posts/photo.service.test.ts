import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { preparePhoto, sniffImage } from './photo.service';

// Small files made on the spot: a real photo, and files that only pretend to be one
const realJpeg = () =>
  sharp({ create: { width: 64, height: 48, channels: 3, background: { r: 200, g: 120, b: 40 } } })
    .jpeg()
    .toBuffer();

const asFile = (bytes: Uint8Array, name = 'pet.jpg', type = 'image/jpeg') => new File([bytes], name, { type });

async function codeOf(p: Promise<unknown>): Promise<string> {
  try {
    await p;
    return 'accepted';
  } catch (e) {
    return (e as { code?: string }).code ?? String(e);
  }
}

// A PNG header that claims a huge picture, with correct checksums, and almost no pixel data
function crc32(bytes: Uint8Array): number {
  let c = ~0;
  for (const b of bytes) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}
function pngClaiming(width: number, height: number): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', Buffer.from([0x78, 0x9c, 0x03, 0x00, 0x00, 0x00, 0x00, 0x01])),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const ZIP = Buffer.from([0x50, 0x4b, 0x03, 0x04, ...Buffer.from('zip bomb pretending to be a photo')]);

describe('sniffImage', () => {
  it('knows the four photo types by their first bytes', async () => {
    expect(sniffImage(await realJpeg())).toBe('jpeg');
    expect(sniffImage(pngClaiming(10, 10))).toBe('png');
    expect(sniffImage(Buffer.from('RIFF\0\0\0\0WEBPVP8 '))).toBe('webp');
    expect(sniffImage(Buffer.from('\0\0\0\x18ftypheic\0\0\0\0'))).toBe('heif');
  });

  it('refuses everything else, whatever its name says', () => {
    expect(sniffImage(ZIP)).toBeNull();
    expect(sniffImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'))).toBeNull();
    expect(sniffImage(Buffer.from('<!doctype html><script>alert(1)</script>'))).toBeNull();
    expect(sniffImage(Buffer.from('%PDF-1.7 something'))).toBeNull();
    expect(sniffImage(Buffer.from('MZ\x90\0 a windows program'))).toBeNull();
    expect(sniffImage(Buffer.from([0xff, 0xd8]))).toBeNull(); // too short to be anything
  });
});

describe('preparePhoto', () => {
  it('turns a real photo into a WebP', async () => {
    const out = await preparePhoto(asFile(await realJpeg()));
    expect(sniffImage(out)).toBe('webp');
    expect((await sharp(out).metadata()).width).toBe(64);
  });

  it('refuses a ZIP named .jpg', async () => {
    expect(await codeOf(preparePhoto(asFile(ZIP)))).toBe('photo_type');
  });

  it('refuses SVG and HTML sent as an image', async () => {
    expect(await codeOf(preparePhoto(asFile(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), 'a.jpg', 'image/svg+xml')))).toBe('photo_type');
    expect(await codeOf(preparePhoto(asFile(Buffer.from('<html><script>alert(1)</script></html>'.padEnd(40)))))).toBe('photo_type');
  });

  it('refuses a pixel bomb before decoding it', async () => {
    // 50 000 x 50 000 = 2.5 billion pixels in a file of about 60 bytes
    expect(await codeOf(preparePhoto(asFile(pngClaiming(50_000, 50_000), 'bomb.png', 'image/png'))))
      .toMatch(/^photo_(too_big|unreadable)$/);
    // one side far too long, the other tiny
    expect(await codeOf(preparePhoto(asFile(pngClaiming(20_000, 2), 'long.png', 'image/png')))).toMatch(/^photo_(too_big|unreadable)$/);
  });

  it('refuses a file too big to read', async () => {
    const big = new Uint8Array(8 * 1024 * 1024 + 1);
    big.set([0xff, 0xd8, 0xff]);
    expect(await codeOf(preparePhoto(asFile(big)))).toBe('photo_too_big');
  });

  it('refuses a broken photo', async () => {
    const half = (await realJpeg()).subarray(0, 60);
    expect(await codeOf(preparePhoto(asFile(half)))).toBe('photo_unreadable');
  });

  it('drops anything stuck on the end of a real photo', async () => {
    const hidden = Buffer.concat([await realJpeg(), ZIP]);
    const out = await preparePhoto(asFile(hidden));
    expect(out.includes(Buffer.from([0x50, 0x4b, 0x03, 0x04]))).toBe(false);
    expect(out.includes(Buffer.from('zip bomb'))).toBe(false);
  });

  it('drops the place a photo was taken (EXIF GPS)', async () => {
    const withGps = await sharp(await realJpeg())
      .withExif({ IFD0: { Make: 'PhoneMaker' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '11/1 33/1 0/1' } })
      .jpeg()
      .toBuffer();
    expect((await sharp(withGps).metadata()).exif).toBeDefined();
    const out = await preparePhoto(asFile(withGps));
    expect((await sharp(out).metadata()).exif).toBeUndefined();
    expect(out.includes(Buffer.from('PhoneMaker'))).toBe(false);
  });
});
