/**
 * Resume Parser Module
 * Handles DOCX and PDF file parsing with security validations
 */

const mammoth = require('mammoth');
const { JSDOM } = require('jsdom');

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const PARSE_TIMEOUT = 30000; // 30 seconds

/**
 * Simple HTML sanitizer using JSDOM
 * @param {string} html - Raw HTML
 * @returns {string} - Sanitized HTML
 */
function sanitizeHtml(html) {
  const dom = new JSDOM(html);
  const document = dom.window.document;
  const body = document.body;
  
  // Remove script tags and event handlers
  const scripts = body.querySelectorAll('script');
  scripts.forEach(script => script.remove());
  
  // Remove all attributes except allowed ones
  const allowedTags = ['p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'strong', 'em', 'span', 'div'];
  const allowedAttrs = ['class'];
  
  const allElements = body.querySelectorAll('*');
  allElements.forEach(el => {
    // Remove disallowed tags
    if (!allowedTags.includes(el.tagName.toLowerCase())) {
      const parent = el.parentNode;
      if (parent) {
        while (el.firstChild) {
          parent.insertBefore(el.firstChild, el);
        }
        parent.removeChild(el);
      }
    } else {
      // Remove disallowed attributes
      Array.from(el.attributes).forEach(attr => {
        if (!allowedAttrs.includes(attr.name)) {
          el.removeAttribute(attr.name);
        }
      });
    }
  });
  
  return body.innerHTML;
}

function normalizeExtractedText(text) {
  return text
    .split('\n')
    .map(line => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

function htmlToPlainText(html) {
  const dom = new JSDOM(html);
  const document = dom.window.document;
  const blockTags = new Set(['P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TR']);

  const walk = (node) => {
    if (node.nodeType === dom.window.Node.TEXT_NODE) {
      return node.nodeValue || '';
    }
    if (node.nodeType !== dom.window.Node.ELEMENT_NODE) {
      return '';
    }

    const element = node;
    if (element.tagName === 'BR') {
      return '\n';
    }

    const text = Array.from(element.childNodes).map(walk).join('');
    if (blockTags.has(element.tagName)) {
      return `${text}\n`;
    }
    return text;
  };

  return normalizeExtractedText(walk(document.body));
}

/**
 * Lazy-load PDF.js for Node.js
 * Uses dynamic import to handle ESM module
 */
async function getPdfJsLib() {
  // Polyfill DOMMatrix for Node.js environment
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
  
  // Dynamic import for ESM compatibility
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  return pdfjs;
}

/**
 * Validate file using magic bytes
 * @param {Buffer} buffer - File buffer
 * @param {string} originalName - Original filename
 * @returns {object} - Validation result
 */
function validateFile(buffer, originalName) {
  // PDF: starts with %PDF
  if (buffer.slice(0, 4).toString() === '%PDF') {
    return { valid: true, mimeType: 'application/pdf' };
  }

  // DOCX: ZIP format (PK)
  if (buffer.slice(0, 2).toString('hex') === '504b') {
    return { valid: true, mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  }

  return { valid: false, error: 'Invalid file type. Only PDF and DOCX files are supported.' };
}

/**
 * Parse DOCX file using mammoth
 * @param {Buffer} buffer - DOCX file buffer
 * @returns {Promise<object>} - Parsing result
 */
async function parseDocx(buffer) {
  try {
    const result = await mammoth.convertToHtml({ buffer });

    // Sanitize HTML
    const cleanHtml = sanitizeHtml(result.value);

    // Extract text from HTML while preserving paragraph, heading, and list boundaries
    const text = htmlToPlainText(cleanHtml);

    return { success: true, text, html: cleanHtml };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Parse PDF file using pdfjs-dist
 * @param {Buffer} buffer - PDF file buffer
 * @returns {Promise<object>} - Parsing result
 */
async function parsePdf(buffer) {
  try {
    const pdfjsLib = await getPdfJsLib();
    const data = new Uint8Array(buffer);

    // Configure PDF.js to use system fonts and CMap for better text extraction
    const loadingTask = pdfjsLib.getDocument({
      data,
      useSystemFonts: true,
      cMapUrl: './node_modules/pdfjs-dist/cmaps/',
      cMapPacked: true,
    });

    const pdf = await loadingTask.promise;
    let fullText = '';
    // Collect text positions for export overlay
    const textPositions = [];

    // Extract text from each page, preserving line structure by grouping items by y-coordinate
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageHeight = page.view?.[3] || 792; // default letter height in points

      const items = textContent.items
        .filter(item => item.str.trim())
        .map(item => {
          const x = item.transform?.[4] ?? item.x ?? 0;
          // pdfjs-dist gives y from bottom. Convert to standard PDF y (from bottom).
          const rawY = item.transform?.[5] ?? item.y ?? 0;
          const w = item.width || (item.str.length * (item.height || 12) * 0.6);
          const h = item.height || 12;
          const fontSize = item.height || 12;
          return {
            text: item.str,
            x, y: rawY,
            w, h,
            fontSize,
            pageNum: i - 1,
          };
        });

      // Record positions for export overlay
      textPositions.push(...items.map(it => ({
        text: it.text,
        pageNum: it.pageNum,
        x: it.x,
        y: it.y,
        w: it.w,
        h: it.h,
        fontSize: it.fontSize,
      })));

      // Sort top-to-bottom, left-to-right to reconstruct reading order
      items.sort((a, b) => {
        if (Math.abs(a.y - b.y) > 3) return b.y - a.y;
        return a.x - b.x;
      });

      // Group items on the same line by y-coordinate
      const lines = [];
      let currentLine = [];
      let currentY = null;

      for (const item of items) {
        if (currentY === null || Math.abs(item.y - currentY) <= 3) {
          currentLine.push(item.text);
          currentY = item.y;
        } else {
          if (currentLine.length > 0) {
            lines.push(currentLine.join(' '));
          }
          currentLine = [item.text];
          currentY = item.y;
        }
      }
      if (currentLine.length > 0) {
        lines.push(currentLine.join(' '));
      }

      fullText += lines.join('\n') + '\n';
    }

    return { success: true, text: fullText.trim(), textPositions };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Extract email from text
 * @param {string} text - Text to search
 * @returns {string|undefined} - Found email or undefined
 */
function extractEmail(text) {
  const match = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  return match ? match[0] : undefined;
}

/**
 * Extract phone number from text
 * @param {string} text - Text to search
 * @returns {string|undefined} - Found phone or undefined
 */
function extractPhone(text) {
  const match = text.match(/[\d\-\(\)\s]{10,}/);
  return match ? match[0].trim() : undefined;
}

/**
 * Parse resume text to structured data
 * @param {string} text - Raw resume text
 * @returns {object} - Structured resume data
 */
function parseResumeText(text) {
  const lines = text.split('\n').filter(line => line.trim());

  // Extract personal info
  const personalInfo = {
    name: lines[0] || '',
    email: extractEmail(text),
    phone: extractPhone(text),
  };

  // Extract sections based on common headers
  const sections = [];
  const sectionPatterns = [
    /^(教育经历|教育背景|学历|教育|education)$/i,
    /^(工作经历|工作经验|实习经历|实习经验|经历|experience|employment|work experience)$/i,
    /^(项目经历|项目经验|项目|projects?)$/i,
    /^(技能专长|专业技能|技能|技术栈|skills?)$/i,
    /^(奖项荣誉|荣誉奖项|获奖经历|奖项|荣誉|awards?)$/i,
    /^(自我评价|个人摘要|个人总结|summary|objective|profile)$/i,
    /^(志愿经历|志愿服务|volunteer)$/i,
  ];

  let currentSection = null;
  lines.forEach(line => {
    const trimmedLine = line.trim();
    const isHeader = trimmedLine.length < 50 && sectionPatterns.some(pattern => pattern.test(trimmedLine));

    // Check if line looks like a section header (short, contains keywords)
    if (isHeader) {
      if (currentSection) sections.push(currentSection);
      currentSection = { title: trimmedLine, items: [] };
    } else if (currentSection) {
      currentSection.items.push(trimmedLine);
    }
  });

  if (currentSection) sections.push(currentSection);

  return {
    personalInfo,
    sections,
    rawText: text,
  };
}

/**
 * Main parse function with timeout
 * @param {Buffer} buffer - File buffer
 * @param {string} mimeType - MIME type of the file
 * @returns {Promise<object>} - Parsed resume result
 */
async function parseResume(buffer, mimeType) {
  return new Promise(async (resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Parse timeout exceeded. File may be too complex.'));
    }, PARSE_TIMEOUT);

    try {
      let result;

      if (mimeType.includes('pdf')) {
        result = await parsePdf(buffer);
      } else if (mimeType.includes('word') || mimeType.includes('docx')) {
        result = await parseDocx(buffer);
      } else {
        clearTimeout(timeout);
        return reject(new Error('Unsupported file type'));
      }

      clearTimeout(timeout);

      if (!result.success) {
        return reject(new Error(result.error));
      }

      const structured = parseResumeText(result.text);

      resolve({
        success: true,
        rawText: result.text,
        structuredData: structured,
      });
    } catch (error) {
      clearTimeout(timeout);
      reject(error);
    }
  });
}

module.exports = {
  validateFile,
  parseResume,
  parseDocx,
  parsePdf,
  parseResumeText,
  htmlToPlainText,
};
