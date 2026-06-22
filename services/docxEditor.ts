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

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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

/**
 * Replace text inside a DOCX XML string.
 *
 * DOCX text is stored inside <w:t> elements, optionally split across
 * multiple runs (<w:r>) due to formatting changes.  We handle both the
 * simple case (one <w:t>) and the split case (multiple consecutive <w:t>).
 */
function replaceInDocxXml(xml: string, search: string, replace: string): string {
  if (!search || search === replace) return xml;
  const escapedSearch = escapeRegex(search);
  const replaceEscaped = xmlEscape(replace);
  const searchUnescaped = xmlUnescape(search);

  // ---- case 1: text is wholly inside a single <w:t> (very common) ----
  // Try both the raw search text and its XML-escaped version
  for (const needle of [escapedSearch, escapeRegex(searchUnescaped)]) {
    const re = new RegExp(
      `(<w:t(?:\\s[^>]*)?>)(${needle})(</w:t>)`,
      'g'
    );
    if (re.test(xml)) {
      re.lastIndex = 0;
      return xml.replace(re, `$1${replaceEscaped}$3`);
    }
  }

  // ---- case 2: text is split across consecutive <w:r> elements ------
  return replaceSplitText(xml, search, replaceEscaped);
}

/**
 * Handle text that spans multiple <w:r> runs (e.g. formatting changes
 * mid-sentence: bold/italic/color).
 *
 * Strategy:
 *  1. Walk the XML and group consecutive runs (everything between
 *     <w:r> and </w:r>).
 *  2. Extract the text from each run's <w:t> elements.
 *  3. Concatenate into a flat string, search for `search`.
 *  4. If found, redistribute `replace` proportionally across the runs.
 *  5. Rebuild that section of XML.
 */
function replaceSplitText(
  xml: string,
  search: string,
  replaceEscaped: string
): string {
  // A run: <w:r> ... <w:t ...>text</w:t> ... </w:r>
  // We look for sequences of consecutive runs that have w:t children.
  const runRegex = /<w:r[\s>](?:(?!<w:r\b)[\s\S])*?<\/w:r>/g;

  // Collect all runs with position info
  interface RunSpan {
    start: number;
    end: number;
    rawXml: string;
    texts: string[]; // unescaped text content of each w:t in order
    tMatches: Array<{ start: number; end: number; text: string }>; // positions within rawXml
  }

  const runs: RunSpan[] = [];
  let m: RegExpExecArray | null;
  while ((m = runRegex.exec(xml)) !== null) {
    const rawXml = m[0];
    const tRegex = /<w:t(\s[^>]*)?>([\s\S]*?)<\/w:t>/g;
    const texts: string[] = [];
    const tMatches: Array<{ start: number; end: number; text: string }> = [];

    let tm: RegExpExecArray | null;
    while ((tm = tRegex.exec(rawXml)) !== null) {
      const unescaped = xmlUnescape(tm[2]);
      texts.push(unescaped);
      tMatches.push({
        start: tm.index + tm[0].indexOf('>', tm[0].indexOf('<w:t')) + 1,
        end: tm.index + tm[0].lastIndexOf('</w:t>'),
        text: tm[2], // original (possibly escaped) text
      });
    }

    if (texts.length > 0) {
      runs.push({
        start: m.index,
        end: m.index + rawXml.length,
        rawXml,
        texts,
        tMatches,
      });
    }
  }

  if (runs.length === 0) return xml;

  // Group consecutive runs and check each group's concatenated text
  interface RunGroup {
    runs: RunSpan[];
    flatText: string;
    charToRun: number[]; // flatText char index → run index within group
  }

  let result = xml;

  // Build groups of consecutive runs
  let i = 0;
  while (i < runs.length) {
    const group: RunSpan[] = [];
    while (i < runs.length) {
      if (group.length === 0) {
        group.push(runs[i]);
        i++;
      } else {
        // Check if there's only whitespace/XML between runs
        const gap = xml.slice(group[group.length - 1].end, runs[i].start);
        if (/^[\s]*$/.test(gap) || gap.length < 20) {
          group.push(runs[i]);
          i++;
        } else {
          break;
        }
      }
    }

    // Concatenate text from all runs in this group
    let flatText = '';
    const charToRun: number[] = [];
    for (let g = 0; g < group.length; g++) {
      for (const t of group[g].texts) {
        for (let c = 0; c < t.length; c++) {
          charToRun.push(g);
        }
        flatText += t;
      }
    }

    // Search for `search` in the concatenated text
    const idx = flatText.indexOf(search);
    if (idx === -1) continue;

    // Found! Now redistribute `replace` across the runs.
    const endIdx = idx + search.length;
    const replaceText = replaceEscaped; // already escaped for XML

    // For each run, compute: how many chars of search it contributed,
    // and allocate proportional chars from replace.
    const searchCharsByRun = new Map<number, number>();
    for (let c = idx; c < endIdx; c++) {
      const runIdx = charToRun[c];
      searchCharsByRun.set(runIdx, (searchCharsByRun.get(runIdx) || 0) + 1);
    }

    const totalSearchChars = endIdx - idx;
    const totalReplaceChars = replaceText.length;
    const ratio = totalSearchChars > 0 ? totalReplaceChars / totalSearchChars : 1;

    let replacePos = 0;
    const newTextByRun = new Map<number, string>();

    for (let g = 0; g < group.length; g++) {
      const contributed = searchCharsByRun.get(g) || 0;
      if (contributed === 0) {
        newTextByRun.set(g, group[g].texts.join(''));
        continue;
      }

      const allocateChars = Math.max(1, Math.round(contributed * ratio));
      const portion = replaceText.slice(replacePos, replacePos + allocateChars);
      replacePos += allocateChars;

      // Reconstruct this run's text: find where the search text starts/ends
      // within this run's concatenated text
      let runTextStart = 0;
      for (let c = 0; c < idx; c++) {
        if (charToRun[c] === g) runTextStart++;
      }
      let runTextEnd = runTextStart;
      for (let c = idx; c < endIdx; c++) {
        if (charToRun[c] === g) runTextEnd++;
      }

      const origRunText = group[g].texts.join('');
      const before = origRunText.slice(0, runTextStart);
      const after = origRunText.slice(runTextEnd);
      newTextByRun.set(g, before + portion + after);
    }

    // Assign any leftover chars to the last run
    if (replacePos < replaceText.length) {
      const lastIdx = group.length - 1;
      newTextByRun.set(lastIdx, (newTextByRun.get(lastIdx) || '') + replaceText.slice(replacePos));
    }

    // Rebuild XML for this group
    for (let g = 0; g < group.length; g++) {
      const run = group[g];
      const newRunText = newTextByRun.get(g) || run.texts.join('');

      // Distribute the new text proportionally across the t elements
      if (run.tMatches.length === 1) {
        // Simple: one w:t element gets all the text
        const tm = run.tMatches[0];
        const beforeRun = run.rawXml.slice(0, tm.start);
        const afterRun = run.rawXml.slice(tm.end);
        const newRawXml = beforeRun + xmlEscape(newRunText) + afterRun;
        result = replaceRange(result, run.start, run.end, newRawXml);
      } else {
        // Multiple w:t elements — distribute proportionally
        const origLengths = run.texts.map((t) => t.length);
        const totalOrig = origLengths.reduce((a, b) => a + b, 0) || 1;
        let newRawXml = run.rawXml;
        let pos = 0;

        for (let t = 0; t < run.tMatches.length; t++) {
          const tm = run.tMatches[t];
          const proportion = origLengths[t] / totalOrig;
          const tLen = t === run.tMatches.length - 1
            ? newRunText.length - pos
            : Math.round(newRunText.length * proportion);
          const portion = newRunText.slice(pos, Math.min(pos + tLen, newRunText.length));
          pos += tLen;

          newRawXml =
            newRawXml.slice(0, tm.start) +
            xmlEscape(portion) +
            newRawXml.slice(tm.end);
        }
        result = replaceRange(result, run.start, run.end, newRawXml);
      }
    }

    // Only replace the first occurrence
    break;
  }

  return result;
}

function replaceRange(s: string, start: number, end: number, replacement: string): string {
  return s.slice(0, start) + replacement + s.slice(end);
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
