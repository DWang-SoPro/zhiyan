import { describe, expect, it } from 'vitest';
import { escapeHtmlForExport } from '../../services/exportService';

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
});
