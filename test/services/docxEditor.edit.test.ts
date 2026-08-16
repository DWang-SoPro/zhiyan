// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import JSZip from 'jszip';
import { JSDOM } from 'jsdom';
import { editOriginalDocx } from '../../services/docxEditor';

async function toFakeFile(buffer: Buffer): Promise<File> {
  const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
  return { arrayBuffer: async () => arrayBuffer } as unknown as File;
}

describe('editOriginalDocx', () => {
  it('replaces text that spans multiple runs without corrupting the XML', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: '负责 ', bold: true }),
                new TextRun({ text: 'React', bold: true }),
                new TextRun({ text: ' 项目开发', bold: false }),
              ],
            }),
            new Paragraph({ children: [new TextRun({ text: '负责后端服务开发' })] }),
          ],
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    const file = await toFakeFile(buffer as Buffer);

    const out = await editOriginalDocx(
      file,
      new Map([['负责 React 项目开发', '主导 React 项目开发与组件库建设']]),
    );

    const zip = await JSZip.loadAsync(await out.arrayBuffer());
    const xml = await zip.files['word/document.xml'].async('string');

    // The document must remain well-formed XML.
    const dom = new JSDOM(xml, { contentType: 'application/xml' });
    const parserErrors = dom.window.document.getElementsByTagName('parsererror');
    expect(parserErrors.length).toBe(0);

    // The rewritten text replaced the original, and the untouched line stays.
    expect(xml).toContain('主导 React 项目开发与组件库建设');
    expect(xml).not.toContain('负责 React 项目开发');
    expect(xml).toContain('负责后端服务开发');
  });
});
