import { describe, expect, it, vi } from 'vitest';
import { escapeHtmlForExport, generatePdfBlob } from '../../services/exportService';

const html2PdfState = vi.hoisted(() => ({
  capturedElement: null as HTMLElement | null,
}));

vi.mock('html2pdf.js', () => ({
  default: () => ({
    set() {
      return this;
    },
    from(element: HTMLElement) {
      html2PdfState.capturedElement = element;
      return this;
    },
    output() {
      return Promise.resolve(new Blob(['%PDF'], { type: 'application/pdf' }));
    },
  }),
}));

describe('exportService HTML escaping', () => {
  it('escapes text before it is interpolated into export HTML', () => {
    expect(escapeHtmlForExport('<img src=x onerror=alert(1)> "quote" & text')).toBe(
      '&lt;img src=x onerror=alert(1)&gt; &quot;quote&quot; &amp; text',
    );
  });

  it('handles nullish values as empty text', () => {
    expect(escapeHtmlForExport(null)).toBe('');
    expect(escapeHtmlForExport(undefined)).toBe('');
  });

  it('exports from an unscaled clone instead of the on-screen transformed preview', async () => {
    document.body.innerHTML = `
      <div
        id="resume-preview"
        style="position: absolute; left: 0; top: 0; width: 210mm; min-height: 297mm; transform: scale(1.1); box-shadow: 0 0 20px black;"
      >
        <p>李雷</p>
      </div>
    `;

    const blob = await generatePdfBlob();

    expect(blob.type).toBe('application/pdf');
    expect(html2PdfState.capturedElement).not.toBeNull();
    expect(html2PdfState.capturedElement?.id).not.toBe('resume-preview');
    expect(html2PdfState.capturedElement?.style.transform).toBe('none');
    expect(html2PdfState.capturedElement?.style.position).toBe('static');
    expect(document.querySelector('[data-pdf-export-clone="true"]')).toBeNull();
  });
});
