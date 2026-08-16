/**
 * PDF Export — overlays AI-optimized text onto the original PDF,
 * preserving the original document's layout, fonts, images, and formatting.
 *
 * Approach:
 * 1. Reconstruct the text lines of each page using pdfjs-dist (with positions,
 *    font sizes, and left edges).
 * 2. For each `{ original, rewritten }` modification, match the original text to
 *    a single line (or a contiguous run of lines) by normalized-text equality.
 * 3. Cover the matched line(s) with a white rectangle and draw the rewritten text
 *    in-place using an embedded CJK font (Noto Sans CJK SC), wrapping to the
 *    original line width so the surrounding layout is untouched.
 */

const fs = require('fs');
const path = require('path');
const { PDFDocument, rgb } = require('pdf-lib');
const fontkit = require('@pdf-lib/fontkit');

// ── font loading ──────────────────────────────────────────────────────

let cachedFontBytes = null;
function getFontBytes() {
  if (!cachedFontBytes) {
    const fontPath = path.join(__dirname, 'fonts', 'NotoSansSC-Regular.ttf');
    cachedFontBytes = fs.readFileSync(fontPath);
  }
  return cachedFontBytes;
}

// ── pdfjs lazy-load (Node) ────────────────────────────────────────────

let pdfjsPromise = null;
function getPdfJsLib() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      // Polyfill DOMMatrix for Node.js environment (required by pdfjs-dist)
      if (typeof globalThis.DOMMatrix === 'undefined') {
        globalThis.DOMMatrix = class DOMMatrix {
          constructor(init) {
            this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = 0; this.f = 0;
            if (typeof init === 'string') {
              const parts = init.match(/matrix\(([^)]+)\)/);
              if (parts) {
                const values = parts[1].split(',').map(parseFloat);
                [this.a, this.b, this.c, this.d, this.e, this.f] = values;
              }
            }
          }
          multiply() { return this; }
          translate() { return this; }
          scale() { return this; }
          rotate() { return this; }
          skewX() { return this; }
          skewY() { return this; }
        };
      }
      return await import('pdfjs-dist/legacy/build/pdf.mjs');
    })();
  }
  return pdfjsPromise;
}

// ── text helpers ──────────────────────────────────────────────────────

// Remove all whitespace for tolerant matching (handles soft line breaks,
// full-width spaces, and spacing differences between extraction passes).
const normalizeWs = (s) => String(s || '').replace(/\s+/g, '');

const BULLET_MARKERS = ['•', '·', '▪', '●', '○', '◦', '■', '□', '-', '–', '—'];

function stripLeadingBullet(text) {
  const trimmed = String(text || '').replace(/^\s+/, '');
  for (const marker of BULLET_MARKERS) {
    if (trimmed.startsWith(marker)) {
      return { marker, rest: trimmed.slice(marker.length).replace(/^\s+/, '') };
    }
  }
  return { marker: '', rest: trimmed };
}

// ── line reconstruction ───────────────────────────────────────────────

/**
 * Extract text lines from a PDF page, with baseline, bbox, and font size.
 * pdfjs-dist returns items in page user space with y from the bottom; pdf-lib
 * also uses bottom-origin coordinates, so positions map 1:1 for standard PDFs.
 */
async function extractPageLines(page) {
  const content = await page.getTextContent();

  const items = content.items
    .filter((it) => it.str && it.str.trim())
    .map((it) => {
      const x = it.transform?.[4] ?? it.x ?? 0;
      const y = it.transform?.[5] ?? it.y ?? 0;
      const h = it.height || Math.abs(it.transform?.[3]) || 12;
      const w = it.width || (it.str.length * h * 0.6);
      return { str: it.str, x, y, w, h, fontSize: h };
    });

  // Sort top-to-bottom, then left-to-right, and group into lines by baseline.
  const sorted = [...items].sort((a, b) => {
    if (Math.abs(a.y - b.y) > 3) return b.y - a.y;
    return a.x - b.x;
  });

  const lines = [];
  let current = null;
  for (const it of sorted) {
    if (!current || Math.abs(it.y - current.y) > 3) {
      if (current) lines.push(current);
      current = {
        text: it.str,
        minX: it.x,
        maxX: it.x + it.w,
        y: it.y,
        maxFontSize: it.fontSize,
        items: [it],
      };
    } else {
      current.text += it.str;
      current.minX = Math.min(current.minX, it.x);
      current.maxX = Math.max(current.maxX, it.x + it.w);
      current.maxFontSize = Math.max(current.maxFontSize, it.fontSize);
      current.items.push(it);
    }
  }
  if (current) lines.push(current);

  return lines;
}

/**
 * Find the line (or contiguous run of lines) matching a normalized `needle`.
 * Returns { lines, startIndex, count } or null.
 */
function findMatchingLines(lines, needle) {
  const target = normalizeWs(needle);
  if (!target) return null;

  // 1. Single-line exact match (most common for short bullets).
  for (let i = 0; i < lines.length; i++) {
    if (normalizeWs(lines[i].text) === target) {
      return { startIndex: i, count: 1 };
    }
  }

  // 2. Contiguous run of lines whose concatenated text equals the target.
  for (let start = 0; start < lines.length; start++) {
    let acc = '';
    for (let end = start; end < lines.length && end - start < 4; end++) {
      acc += normalizeWs(lines[end].text);
      if (acc === target) return { startIndex: start, count: end - start + 1 };
      if (acc.length > target.length * 1.5) break;
    }
  }

  // 3. Fuzzy: a single line whose normalized text contains the target.
  for (let i = 0; i < lines.length; i++) {
    if (normalizeWs(lines[i].text).includes(target)) {
      return { startIndex: i, count: 1 };
    }
  }

  return null;
}

// ── wrapping ──────────────────────────────────────────────────────────

function wrapText(text, font, fontSize, maxWidth) {
  const width = maxWidth > 0 ? maxWidth : 400;
  const out = [];
  let line = '';
  for (const ch of text) {
    const candidate = line + ch;
    if (line && font.widthOfTextAtSize(candidate, fontSize) > width) {
      out.push(line);
      line = ch;
    } else {
      line = candidate;
    }
  }
  if (line) out.push(line);
  return out.length ? out : [''];
}

/**
 * Wrap `text` so it fits within `maxWidth` and at most `maxLines` lines,
 * shrinking the font size (down to ~55% of the original) when necessary so the
 * rewritten text occupies the same vertical space as the original block and
 * never overlaps the lines below it.
 *
 * Guarantees the result has at most `maxLines` lines: if even the minimum size
 * cannot fit the text, the last kept line is truncated with an ellipsis.
 *
 * @returns {{ lines: string[], size: number }}
 */
function fitText(text, font, fontSize, maxWidth, maxLines) {
  const width = maxWidth > 0 ? maxWidth : 400;
  const minSize = Math.max(5, fontSize * 0.55);
  for (let size = fontSize; size >= minSize; size -= 0.5) {
    const lines = wrapText(text, font, size, width);
    if (lines.length <= maxLines) return { lines, size };
  }
  // Even at the minimum size it overflows maxLines — truncate to fit exactly.
  const lines = wrapText(text, font, minSize, width);
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1] + '…';
  while (last.length > 1 && font.widthOfTextAtSize(last, minSize) > width) {
    last = last.slice(0, -2) + '…';
  }
  kept[maxLines - 1] = last;
  return { lines: kept, size: minSize };
}

// ── core ──────────────────────────────────────────────────────────────

/**
 * Process a PDF by overlaying rewritten text onto the original document.
 *
 * @param {Buffer} pdfBuffer - Original PDF buffer
 * @param {Array} modifications - [{ original, rewritten }]
 * @returns {Promise<Buffer>} Modified PDF buffer
 */
async function editOriginalPdf(pdfBuffer, modifications) {
  const mods = (modifications || []).filter(
    (m) => m && m.original && m.rewritten && m.original !== m.rewritten
  );
  if (mods.length === 0) return Buffer.from(pdfBuffer);

  const pdfjsLib = await getPdfJsLib();
  const src = new Uint8Array(pdfBuffer);
  const srcDoc = await pdfjsLib.getDocument({ data: src, useSystemFonts: true }).promise;

  // Reconstruct all lines first so we can match across the whole document.
  const pages = [];
  for (let i = 1; i <= srcDoc.numPages; i++) {
    const page = await srcDoc.getPage(i);
    const lines = await extractPageLines(page);
    pages.push({ lines });
  }

  // Open with pdf-lib and embed the CJK font once.
  const pdfDoc = await PDFDocument.load(pdfBuffer);
  pdfDoc.registerFontkit(fontkit);
  const font = await pdfDoc.embedFont(getFontBytes(), { subset: true });
  const outPages = pdfDoc.getPages();

  let applied = 0;
  for (const mod of mods) {
    for (let p = 0; p < pages.length; p++) {
      const { lines } = pages[p];
      const match = findMatchingLines(lines, mod.original);
      if (!match || p >= outPages.length) continue;

      const matchedLines = lines.slice(match.startIndex, match.startIndex + match.count);
      const page = outPages[p];

      const minX = Math.min(...matchedLines.map((l) => l.minX));
      const maxX = Math.max(...matchedLines.map((l) => l.maxX));
      const minY = Math.min(...matchedLines.map((l) => l.y));
      const maxY = Math.max(...matchedLines.map((l) => l.y));
      const fontSize = Math.max(...matchedLines.map((l) => l.maxFontSize));
      const blockWidth = Math.max(1, maxX - minX);

      // Preserve a leading bullet marker if the original had one.
      const originalMarker = stripLeadingBullet(matchedLines[0].text).marker;
      let rewritten = String(mod.rewritten);
      if (originalMarker && !stripLeadingBullet(rewritten).marker) {
        rewritten = originalMarker + ' ' + rewritten;
      }

      // Available horizontal room: from the block's left edge to a reduced right
      // margin (symmetric to the left margin), so longer rewrites wrap across the
      // full line width instead of the narrow original block — fewer lines, and
      // therefore less shrinking and no vertical spill.
      const pageWidth = page.getWidth();
      const wrapWidth = Math.max(blockWidth, pageWidth - 2 * minX);

      const maxLines = Math.max(1, matchedLines.length);
      const { lines: fittedLines, size } = fitText(rewritten, font, fontSize, wrapWidth, maxLines);

      // Align drawn baselines to the original block's own baseline spacing, so the
      // rewritten text occupies exactly the original vertical extent and cannot
      // drift into the lines above or below.
      const lineHeight = maxLines > 1 ? (maxY - minY) / (maxLines - 1) : fontSize * 1.4;

      const ascent = fontSize * 0.9;
      const descent = fontSize * 0.3;

      // Cover the original block (top ascender to bottom descender).
      page.drawRectangle({
        x: minX - 2,
        y: minY - descent - 2,
        width: wrapWidth + 4,
        height: (maxY - minY) + ascent + descent + 4,
        color: rgb(1, 1, 1),
      });

      // Draw the rewritten text top-to-bottom, aligned to the original baselines.
      try {
        fittedLines.forEach((textLine, idx) => {
          page.drawText(textLine, {
            x: minX,
            y: maxY - idx * lineHeight,
            size,
            font,
            color: rgb(0, 0, 0),
          });
        });
        applied++;
      } catch (err) {
        console.warn(`[pdfExport] Failed to draw text (page ${p}):`, err.message);
      }

      break; // modification matched on this page; stop searching further pages
    }
  }

  console.log(`[pdfExport] Applied ${applied}/${mods.length} modifications`);
  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}

module.exports = { editOriginalPdf, fitText, wrapText };
