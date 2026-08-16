// @vitest-environment node
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const fs = require('fs') as typeof import('fs');
const path = require('path') as typeof import('path');

function loadPdfExport() {
  const exportPath = require.resolve('../../server/pdfExport');
  delete require.cache[exportPath];
  return require('../../server/pdfExport');
}

// Resolve the bundled CJK font relative to the project root (vitest runs from here).
const FONT_PATH = path.join(process.cwd(), 'server', 'fonts', 'NotoSansSC-Regular.ttf');

describe('pdfExport', () => {
  it('overlays rewritten Chinese text onto the original PDF, preserving untouched lines', async () => {
    const { PDFDocument, rgb } = require('pdf-lib');
    const fontkit = require('@pdf-lib/fontkit');

    expect(fs.existsSync(FONT_PATH)).toBe(true);
    const fontBytes = new Uint8Array(fs.readFileSync(FONT_PATH));

    // Build a source PDF with two Chinese lines.
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const font = await doc.embedFont(fontBytes);
    const page = doc.addPage([595, 842]);
    page.drawText('负责 React 项目开发', { x: 50, y: 760, size: 12, font, color: rgb(0, 0, 0) });
    page.drawText('负责后端服务开发', { x: 50, y: 730, size: 12, font, color: rgb(0, 0, 0) });
    const srcBuffer = Buffer.from(await doc.save());

    const { editOriginalPdf } = loadPdfExport();
    const out = await editOriginalPdf(srcBuffer, [
      { original: '负责 React 项目开发', rewritten: '主导 React 项目开发与组件库建设' },
    ]);

    expect(Buffer.isBuffer(out)).toBe(true);
    expect(out.length).toBeGreaterThan(0);

    // Extract text from the output to confirm the rewrite was applied and the
    // untouched second line is preserved.
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const loaded = await pdfjs.getDocument({ data: new Uint8Array(out), useSystemFonts: true }).promise;
    const outPage = await loaded.getPage(1);
    const tc = await outPage.getTextContent();
    const text = tc.items.map((item: { str: string }) => item.str).join(' ');

    expect(text).toContain('主导');
    expect(text).toContain('负责后端服务开发');
  }, 30000);

  it('fitText shrinks the font so a longer rewrite fits the original line count', async () => {
    const { PDFDocument } = require('pdf-lib');
    const fontkit = require('@pdf-lib/fontkit');

    const fontBytes = new Uint8Array(fs.readFileSync(FONT_PATH));
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const font = await doc.embedFont(fontBytes);

    const { fitText } = loadPdfExport();

    // A rewrite ~30% wider than the block must still collapse to a single line
    // (shrunk), rather than wrapping onto a second line that would overlap.
    const text = '主导 React 项目开发与组件库建设';
    const size = 12;
    const widthAtFullSize = font.widthOfTextAtSize(text, size);
    const blockWidth = widthAtFullSize * 0.7; // narrower than the text needs at 12pt

    const { lines, size: fitSize } = fitText(text, font, size, blockWidth, 1);

    expect(lines.length).toBe(1);
    expect(fitSize).toBeLessThan(size);
  }, 30000);

  it('keeps a long rewrite on one line so it does not overlap the following line', async () => {
    const { PDFDocument, rgb } = require('pdf-lib');
    const fontkit = require('@pdf-lib/fontkit');

    const fontBytes = new Uint8Array(fs.readFileSync(FONT_PATH));
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const font = await doc.embedFont(fontBytes);
    const page = doc.addPage([595, 842]);
    page.drawText('负责 React 项目开发与维护', { x: 50, y: 720, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText('负责后端服务开发与优化', { x: 50, y: 700, size: 11, font, color: rgb(0, 0, 0) });
    const srcBuffer = Buffer.from(await doc.save());

    const { editOriginalPdf } = loadPdfExport();
    const out = await editOriginalPdf(srcBuffer, [
      { original: '负责 React 项目开发与维护', rewritten: '主导 React 项目开发与组件库建设并推动前端工程化落地' },
    ]);

    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const loaded = await pdfjs.getDocument({ data: new Uint8Array(out), useSystemFonts: true }).promise;
    const outPage = await loaded.getPage(1);
    const tc = await outPage.getTextContent();
    const items = tc.items
      .filter((it: { str?: string }) => it.str && it.str.trim())
      .map((it: { str: string; transform?: number[] }) => ({ str: it.str, y: it.transform?.[5] ?? 0 }))
      .sort((a, b) => b.y - a.y);

    // The rewritten text must sit on a single line (its start and end share one
    // item), and its baseline must be above the untouched second line.
    const rewritten = items.find((it) => it.str.includes('主导'));
    expect(rewritten).toBeTruthy();
    expect(rewritten!.str).toContain('落地');

    const second = items.find((it) => it.str.includes('负责后端'));
    expect(second).toBeTruthy();
    expect(rewritten!.y).toBeGreaterThan(second!.y);
  }, 30000);

  it('aligns a multi-line rewrite to the original baselines without drifting down', async () => {
    const { PDFDocument, rgb } = require('pdf-lib');
    const fontkit = require('@pdf-lib/fontkit');

    const fontBytes = new Uint8Array(fs.readFileSync(FONT_PATH));
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const font = await doc.embedFont(fontBytes);
    const page = doc.addPage([595, 842]);
    // A two-line summary followed by a section header.
    page.drawText('五年互联网公司前端开发经验，擅长React和Vue框架，', { x: 50, y: 703, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText('主导多个大型项目的架构设计与性能优化。', { x: 50, y: 685, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText('工作经历', { x: 50, y: 655, size: 13, font, color: rgb(0, 0, 0) });
    const srcBuffer = Buffer.from(await doc.save());

    const { editOriginalPdf } = loadPdfExport();
    const out = await editOriginalPdf(srcBuffer, [
      {
        original: '五年互联网公司前端开发经验，擅长React和Vue框架，主导多个大型项目的架构设计与性能优化。',
        rewritten: '拥有五年互联网公司前端开发经验，精通React与Vue等主流框架，主导过多个大型项目的架构设计、性能优化与团队技术方案评审，具备扎实的工程能力。',
      },
    ]);

    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const loaded = await pdfjs.getDocument({ data: new Uint8Array(out), useSystemFonts: true }).promise;
    const outPage = await loaded.getPage(1);
    const tc = await outPage.getTextContent();
    const items = tc.items
      .filter((it: { str?: string }) => it.str && it.str.trim())
      .map((it: { str: string; transform?: number[] }) => ({ str: it.str, y: it.transform?.[5] ?? 0 }))
      .sort((a, b) => b.y - a.y);

    // The rewrite's last line must sit exactly at the original second baseline
    // (685), not drift lower toward the header below at 655.
    const tail = items.find((it) => it.str.includes('工程能力'));
    expect(tail).toBeTruthy();
    expect(Math.abs(tail!.y - 685)).toBeLessThan(1);

    const header = items.find((it) => it.str.includes('工作经历'));
    expect(header).toBeTruthy();
    expect(header!.y).toBe(655);
  }, 30000);
});
