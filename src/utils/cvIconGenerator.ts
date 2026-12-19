import { crc32 } from './zipBuilder';

function adler32(data: Uint8Array): number {
  let a = 1;
  let b = 0;
  for (let i = 0; i < data.length; i++) {
    a = (a + data[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

function encodeStoredZlib(raw: Uint8Array): Uint8Array {
  const maxBlock = 65535;
  const blockCount = Math.max(1, Math.ceil(raw.length / maxBlock));
  const out = new Uint8Array(2 + raw.length + blockCount * 5 + 4);
  let pos = 0;

  // Zlib header (CM=8, CINFO=7, FCHECK)
  out[pos++] = 0x78;
  out[pos++] = 0x01;

  let offset = 0;
  for (let i = 0; i < blockCount; i++) {
    const len = Math.min(maxBlock, raw.length - offset);
    const isFinal = i === blockCount - 1 ? 1 : 0;
    out[pos++] = isFinal;
    out[pos++] = len & 0xff;
    out[pos++] = (len >>> 8) & 0xff;
    const nlen = ~len & 0xffff;
    out[pos++] = nlen & 0xff;
    out[pos++] = (nlen >>> 8) & 0xff;
    out.set(raw.subarray(offset, offset + len), pos);
    pos += len;
    offset += len;
  }

  const adler = adler32(raw);
  out[pos++] = (adler >>> 24) & 0xff;
  out[pos++] = (adler >>> 16) & 0xff;
  out[pos++] = (adler >>> 8) & 0xff;
  out[pos++] = adler & 0xff;
  return out;
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i++) {
    chunk[4 + i] = type.charCodeAt(i);
  }
  chunk.set(data, 8);
  const crc = crc32(chunk.subarray(4, 8 + data.length));
  view.setUint32(8 + data.length, crc, false);
  return chunk;
}

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function inRoundedRect(x: number, y: number, x0: number, y0: number, x1: number, y1: number, r: number): boolean {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
  const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
  return Math.hypot(x - cx, y - cy) <= r;
}

function isInsideCVLetters(rx: number, ry: number): boolean {
  // Bold 'C' on left half (0.21..0.45, 0.14..0.32)
  const cCx = 0.345;
  const cCy = 0.23;
  const cDist = Math.hypot((rx - cCx) / 0.105, (ry - cCy) / 0.092);
  const inCRing = cDist <= 1.0 && cDist >= 0.52;
  const cOpening = rx > cCx + 0.025 && Math.abs(ry - cCy) < 0.042;
  if (inCRing && !cOpening) return true;

  // Bold 'V' on right half (0.52..0.78, 0.14..0.32)
  const vLeft = distToSegment(rx, ry, 0.545, 0.15, 0.65, 0.31) <= 0.028;
  const vRight = distToSegment(rx, ry, 0.755, 0.15, 0.65, 0.31) <= 0.028;
  return vLeft || vRight;
}

export interface CVIconOptions {
  size: number;
  maskable?: boolean;
  round?: boolean;
}

export function generateCVIconPng({ size, maskable = false, round = false }: CVIconOptions): Uint8Array {
  const raw = new Uint8Array((size * 4 + 1) * size);

  const green: [number, number, number, number] = [4, 38, 31, 255];
  const gold: [number, number, number, number] = [156, 133, 92, 255];
  const paper: [number, number, number, number] = [249, 247, 242, 255];
  const muted: [number, number, number, number] = [61, 79, 75, 255];
  const transparent: [number, number, number, number] = [0, 0, 0, 0];

  const scale = maskable ? 0.66 : 0.82;
  const docW = size * 0.72 * scale;
  const docH = size * 0.84 * scale;
  const docX0 = (size - docW) / 2;
  const docX1 = docX0 + docW;
  const docY0 = (size - docH) / 2;
  const docY1 = docY0 + docH;
  const docRadius = size * 0.045 * scale;
  const innerPad = docW * 0.075;
  const innerBorder = Math.max(1, size * 0.009);
  const foldSize = docW * 0.17;

  const framePad = size * 0.075;
  const frameThick = Math.max(2, size * 0.018);

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      let col = green;

      if (round) {
        const dist = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2);
        if (dist > size * 0.48) {
          const p = rowStart + 1 + x * 4;
          raw[p] = transparent[0];
          raw[p + 1] = transparent[1];
          raw[p + 2] = transparent[2];
          raw[p + 3] = transparent[3];
          continue;
        }
      }

      if (!maskable && !round) {
        const inOuterFrame =
          inRoundedRect(x, y, framePad, framePad, size - framePad, size - framePad, size * 0.11) &&
          !inRoundedRect(
            x,
            y,
            framePad + frameThick,
            framePad + frameThick,
            size - framePad - frameThick,
            size - framePad - frameThick,
            size * 0.09
          );
        if (inOuterFrame) col = gold;
      }

      // CV paper sheet with folded top-left corner
      const inDoc = inRoundedRect(x, y, docX0, docY0, docX1, docY1, docRadius);
      const inCutCorner = x - docX0 + (y - docY0) < foldSize;
      if (inDoc && !inCutCorner) {
        col = paper;

        // Folded corner triangle
        const inFoldTriangle =
          x <= docX0 + foldSize &&
          y <= docY0 + foldSize &&
          x - docX0 + (y - docY0) >= foldSize - 1;
        if (inFoldTriangle) {
          col = gold;
        } else {
          // Inner gold hairline frame
          const inInnerBox = inRoundedRect(
            x,
            y,
            docX0 + innerPad,
            docY0 + innerPad,
            docX1 - innerPad,
            docY1 - innerPad,
            docRadius * 0.4
          );
          const insideInnerBox = inRoundedRect(
            x,
            y,
            docX0 + innerPad + innerBorder,
            docY0 + innerPad + innerBorder,
            docX1 - innerPad - innerBorder,
            docY1 - innerPad - innerBorder,
            docRadius * 0.3
          );
          if (inInnerBox && !insideInnerBox) {
            col = gold;
          } else {
            const rx = (x - docX0) / docW;
            const ry = (y - docY0) / docH;

            if (isInsideCVLetters(rx, ry)) {
              col = green;
            } else if (rx > 0.16 && rx < 0.84 && ry > 0.37 && ry < 0.395) {
              col = gold;
            } else if (rx > 0.16 && rx < 0.84 && ry > 0.41 && ry < 0.425) {
              col = gold;
            } else if (rx > 0.62 && rx < 0.82 && ry > 0.48 && ry < 0.67) {
              // Avatar card silhouette on right
              const isHead = Math.hypot((rx - 0.72) / 0.052, (ry - 0.545) / 0.044) <= 1;
              const isShoulders =
                ry >= 0.605 && ry <= 0.665 && Math.abs(rx - 0.72) <= 0.075 * (1 - (0.665 - ry) * 2);
              col = isHead || isShoulders ? paper : gold;
            } else if (rx > 0.16 && rx < 0.56 && ry > 0.49 && ry < 0.535) {
              col = green;
            } else if (rx > 0.16 && rx < 0.56 && ry > 0.565 && ry < 0.60) {
              col = muted;
            } else if (rx > 0.24 && rx < 0.56 && ry > 0.625 && ry < 0.66) {
              col = muted;
            } else if (rx > 0.16 && rx < 0.84 && ry > 0.735 && ry < 0.77) {
              col = green;
            } else if (rx > 0.16 && rx < 0.74 && ry > 0.805 && ry < 0.84) {
              col = muted;
            }
          }
        }
      }

      const p = rowStart + 1 + x * 4;
      raw[p] = col[0];
      raw[p + 1] = col[1];
      raw[p + 2] = col[2];
      raw[p + 3] = col[3];
    }
  }

  const ihdr = new Uint8Array(13);
  const iv = new DataView(ihdr.buffer);
  iv.setUint32(0, size, false);
  iv.setUint32(4, size, false);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = makePngChunk('IHDR', ihdr);
  const idatChunk = makePngChunk('IDAT', encodeStoredZlib(raw));
  const iendChunk = makePngChunk('IEND', new Uint8Array(0));

  const png = new Uint8Array(
    signature.length + ihdrChunk.length + idatChunk.length + iendChunk.length
  );
  let cursor = 0;
  png.set(signature, cursor);
  cursor += signature.length;
  png.set(ihdrChunk, cursor);
  cursor += ihdrChunk.length;
  png.set(idatChunk, cursor);
  cursor += idatChunk.length;
  png.set(iendChunk, cursor);
  return png;
}
