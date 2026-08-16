/**
 * DOCX original-file editor.
 *
 * Opens the uploaded .docx as a ZIP, finds the original text in word/document.xml,
 * replaces it with the optimized text, and re-packs. All original formatting
 * (fonts, colors, tables, images, margins) is preserved because we only change
 * the text content inside <w:t> elements.
 */
import JSZip from 'jszip';

// ── helpers ──────────────────────────────────────────────────────────

const xmlEscape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const xmlUnescape = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');

// ── build modification map ───────────────────────────────────────────

export function buildModificationMap(resumeData: any): Map<string, string> {
  const map = new Map<string, string>();

  // summary
  if (resumeData._originalSummary && resumeData.summary !== resumeData._originalSummary) {
    map.set(resumeData._originalSummary, resumeData.summary);
  }

  // sections → items → bullets
  for (const section of resumeData.sections || []) {
    for (const item of section.items || []) {
      if ((item as any)._originalTitle && item.title !== (item as any)._originalTitle) {
        map.set((item as any)._originalTitle, item.title);
      }
      for (const bullet of item.bullets || []) {
        const orig = (bullet as any)._originalRaw;
        if (orig && bullet.raw !== orig && orig.length >= 3) {
          map.set(orig, bullet.raw);
        }
      }
    }
  }

  return map;
}

// ── core replacement logic ───────────────────────────────────────────

interface TextSegment {
  /** index in the XML string just after the opening <w:t ...> tag's '>' */
  textStart: number;
  /** index in the XML string where the closing </w:t> begins */
  textEnd: number;
  /** decoded text content */
  text: string;
}

/**
 * Collect every <w:t> element in document order, recording its text and the
 * exact character positions of the text content within the XML string.
 */
function collectSegments(xml: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const tRegex = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g;
  let m: RegExpExecArray | null;
  while ((m = tRegex.exec(xml)) !== null) {
    const full = m[0];
    const textStart = m.index + full.indexOf('>') + 1;
    const textEnd = m.index + full.lastIndexOf('</w:t>');
    segments.push({ textStart, textEnd, text: xmlUnescape(m[1]) });
  }
  return segments;
}

/**
 * Replace text inside a DOCX XML string, correctly handling the case where the
 * search text spans multiple <w:t> elements (e.g. formatting changes mid-run).
 *
 * Strategy (index-safe, no corruption):
 *  1. Collect all <w:t> segments with their positions once.
 *  2. Match each modification against the concatenated flat text.
 *  3. Distribute the rewritten text across the affected segments.
 *  4. Rebuild the XML by rewriting segments in reverse order so earlier
 *     positions stay valid.
 */
function replaceInDocxXml(xml: string, search: string, replace: string): string {
  if (!search || search === replace) return xml;
  const segments = collectSegments(xml);
  if (segments.length === 0) return xml;

  // Working copy of each segment's text.
  const newTexts = segments.map((s) => s.text);

  // --- locate the match within the flat text ---
  let flat = '';
  const charToSeg: number[] = [];
  const flatStarts: number[] = [];
  newTexts.forEach((t, si) => {
    flatStarts[si] = flat.length;
    for (let i = 0; i < t.length; i++) charToSeg.push(si);
    flat += t;
  });

  let idx = flat.indexOf(search);
  let normalized = false;
  if (idx === -1) {
    // Whitespace-tolerant fallback: collapse all whitespace on both sides.
    const collapse = (s: string) => s.replace(/\s+/g, '');
    const flatCollapsed = collapse(flat);
    const searchCollapsed = collapse(search);
    const cIdx = flatCollapsed.indexOf(searchCollapsed);
    if (cIdx !== -1) {
      // Map collapsed index back to raw index (approx: walk the collapsed string).
      let raw = 0;
      let collapsed = 0;
      while (collapsed < cIdx && raw < flat.length) {
        if (/\s/.test(flat[raw])) {
          raw++;
        } else {
          raw++;
          collapsed++;
        }
      }
      idx = raw;
      normalized = true;
    }
  }

  if (idx === -1) return xml;

  const searchRawLength = normalized ? search.replace(/\s+/g, '').length : search.length;
  const endIdx = idx + searchRawLength;

  const firstSeg = charToSeg[idx];
  const lastSeg = charToSeg[Math.min(endIdx - 1, charToSeg.length - 1)];
  if (firstSeg === undefined || lastSeg === undefined) return xml;

  const startOffset = idx - flatStarts[firstSeg];
  const endOffset = endIdx - flatStarts[lastSeg];

  for (let si = firstSeg; si <= lastSeg; si++) {
    if (si === firstSeg && si === lastSeg) {
      newTexts[si] = newTexts[si].slice(0, startOffset) + replace + newTexts[si].slice(endOffset);
    } else if (si === firstSeg) {
      newTexts[si] = newTexts[si].slice(0, startOffset) + replace;
    } else if (si === lastSeg) {
      newTexts[si] = newTexts[si].slice(endOffset);
    } else {
      newTexts[si] = '';
    }
  }

  // Rebuild in reverse order so earlier positions remain valid.
  let result = xml;
  for (let si = segments.length - 1; si >= 0; si--) {
    const seg = segments[si];
    if (newTexts[si] !== seg.text) {
      result = result.slice(0, seg.textStart) + xmlEscape(newTexts[si]) + result.slice(seg.textEnd);
    }
  }
  return result;
}

// ── public API ───────────────────────────────────────────────────────

export async function editOriginalDocx(
  originalFile: File,
  modifications: Map<string, string>
): Promise<Blob> {
  const arrayBuffer = await originalFile.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);

  let modifiedCount = 0;

  // Process word/document.xml (main content)
  const docPath = 'word/document.xml';
  if (zip.files[docPath]) {
    let xml = await zip.files[docPath].async('string');

    for (const [original, rewritten] of modifications) {
      if (!original || original === rewritten || original.length < 3) continue;
      const before = xml;
      xml = replaceInDocxXml(xml, original, rewritten);
      if (xml !== before) modifiedCount++;
    }

    zip.file(docPath, xml);
  }

  // Also process headers and footers
  for (const path of Object.keys(zip.files)) {
    if (path === docPath) continue;
    if (!path.startsWith('word/') || !path.endsWith('.xml')) continue;
    if (zip.files[path].dir) continue;

    let xml = await zip.files[path].async('string');
    let changed = false;

    for (const [original, rewritten] of modifications) {
      if (!original || original === rewritten || original.length < 3) continue;
      const before = xml;
      xml = replaceInDocxXml(xml, original, rewritten);
      if (xml !== before) { changed = true; modifiedCount++; }
    }

    if (changed) zip.file(path, xml);
  }

  console.log(`[docxEditor] Modified ${modifiedCount} text occurrences in original file`);

  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}
