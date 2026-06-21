import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('PDF preview and export dependencies', () => {
  it('does not hardcode external CDN script or worker URLs', () => {
    const exportService = readFileSync('services/exportService.ts', 'utf8');
    const pdfPreview = readFileSync('components/OriginalPDFPreview.tsx', 'utf8');

    expect(exportService).not.toContain('cdnjs.cloudflare.com');
    expect(exportService).not.toContain('document.createElement(\'script\')');
    expect(pdfPreview).not.toContain('cdn.jsdelivr.net');
  });
});
