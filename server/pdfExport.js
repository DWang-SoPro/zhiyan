/**
 * PDF Export — overlays AI-optimized text onto the original PDF,
 * preserving the original document's layout, fonts, images, and formatting.
 *
 * Uses pdf-lib to:
 * 1. Load the original PDF
 * 2. For each text replacement: cover old text with a white rectangle,
 *    then draw the new text in the same position
 */

const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

/**
 * Extract text items with positions from a PDF page.
 * Returns { text, x, y, width, height, fontSize } for each text span.
 */
function extractTextItems(page) {
  // pdf-lib doesn't directly expose text content with positions.
  // We use a workaround: parse the page's content stream to find
  // text operations, or simply accept position data from the client.
  //
  // For the MVP, we accept text positions from the frontend's parsing
  // (which used pdfjs-dist during upload to find text positions).
  return [];
}

/**
 * Overlay modified text on a PDF page.
 *
 * @param {PDFPage} page - The pdf-lib page object
 * @param {Array} replacements - [{ original, rewritten, x, y, width, height, fontSize }]
 */
function applyReplacementsToPage(page, replacements) {
  const { width, height } = page.getSize();
  const font = null; // Will embed Helvetica as fallback

  for (const rep of replacements) {
    const { original, rewritten, x, y, w, h, fontSize } = rep;
    if (!original || !rewritten || original === rewritten) continue;

    // PDF coordinates: origin is bottom-left. Text positions from pdfjs-dist
    // are also bottom-left based, so we can use them directly.
    const textX = x || 50;
    const textY = y || height - 50;
    const textW = w || 200;
    const textH = h || (fontSize || 12) * 1.2;
    const fs = fontSize || 12;

    // Draw white rectangle to cover old text
    page.drawRectangle({
      x: textX - 2,
      y: textY - textH + 2,
      width: textW + 4,
      height: textH + 4,
      color: rgb(1, 1, 1), // white
    });

    // Draw new text
    // Note: pdf-lib requires fonts to be embedded. We'll use the
    // standard Helvetica font as a reasonable fallback.
    page.drawText(rewritten, {
      x: textX,
      y: textY - fs,
      size: fs,
      color: rgb(0, 0, 0),
    });
  }
}

/**
 * Process a PDF file by overlaying modified text.
 *
 * @param {Buffer} pdfBuffer - Original PDF file buffer
 * @param {Array} modifications - [{ pageNum, original, rewritten, x, y, width, height, fontSize }]
 * @returns {Promise<Buffer>} Modified PDF buffer
 */
async function editOriginalPdf(pdfBuffer, modifications) {
  const pdfDoc = await PDFDocument.load(pdfBuffer);
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();

  // Group modifications by page
  const byPage = new Map();
  for (const mod of modifications) {
    const pageNum = mod.pageNum || 0;
    if (!byPage.has(pageNum)) byPage.set(pageNum, []);
    byPage.get(pageNum).push(mod);
  }

  for (const [pageNum, replacements] of byPage) {
    if (pageNum < pages.length) {
      const page = pages[pageNum];
      const { height } = page.getSize();

      for (const rep of replacements) {
        const { original, rewritten, x, y, w, h, fontSize } = rep;
        if (!original || !rewritten || original === rewritten) continue;

        const textX = x || 50;
        // pdfjs-dist coordinates: y from bottom. pdf-lib also uses bottom-origin.
        const textY = y || (height - 50);
        const textW = w || 250;
        const textH = h || (fontSize || 12) * 1.4;
        const fs = fontSize || 12;

        // Cover old text with white rectangle (add padding)
        page.drawRectangle({
          x: textX - 2,
          y: textY - 2,
          width: textW + 4,
          height: textH + 4,
          color: rgb(1, 1, 1),
        });

        // Draw new text in Helvetica
        try {
          page.drawText(rewritten, {
            x: textX,
            y: textY,
            size: fs,
            font: helveticaFont,
            color: rgb(0, 0, 0),
          });
        } catch (drawErr) {
          console.warn(`[pdfExport] Failed to draw text at page ${pageNum}:`, drawErr.message);
        }
      }
    }
  }

  // Save modified PDF
  const modifiedPdfBytes = await pdfDoc.save();
  return Buffer.from(modifiedPdfBytes);
}

module.exports = { editOriginalPdf };
