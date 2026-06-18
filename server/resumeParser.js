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

    // Extract text from HTML
    const text = cleanHtml
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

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

    // Extract text from each page, preserving line structure by grouping items by y-coordinate
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();

      const items = textContent.items
        .filter(item => item.str.trim())
        .map(item => {
          const y = item.transform?.[5] ?? item.y ?? 0;
          const x = item.transform?.[4] ?? item.x ?? 0;
          return { text: item.str, x, y };
        });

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

    return { success: true, text: fullText.trim() };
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
  const sectionKeywords = ['education', 'experience', 'projects', 'skills', 'awards', 'summary', 'objective'];

  let currentSection = null;
  lines.forEach(line => {
    const lowerLine = line.toLowerCase();
    const isHeader = sectionKeywords.some(kw => lowerLine.includes(kw));

    // Check if line looks like a section header (short, contains keywords)
    if (isHeader && line.length < 50 && (line.toUpperCase() === line || /^[A-Z][a-z]+/.test(line))) {
      if (currentSection) sections.push(currentSection);
      currentSection = { title: line.trim(), items: [] };
    } else if (currentSection) {
      currentSection.items.push(line.trim());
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
};
