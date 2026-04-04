# Task 4 Learnings - Resume Parser Implementation

## Dependencies Installed
- mammoth: ^1.12.0 - DOCX file parsing
- pdfjs-dist: ^5.6.205 - PDF file parsing  
- isomorphic-dompurify: ^3.7.1 - HTML sanitization
- jsdom: ^29.0.1 - DOM environment for sanitization

## Implementation Notes

### PDF.js Node.js Compatibility
- pdfjs-dist 5.x uses ESM modules and requires DOMMatrix
- Solution: Dynamic import with DOMMatrix polyfill for Node.js
- Used legacy build path: `pdfjs-dist/legacy/build/pdf.mjs`

### HTML Sanitization
- isomorphic-dompurify is ESM-only, incompatible with CommonJS
- Implemented custom sanitizer using JSDOM directly
- Removes script tags and disallowed attributes

### Magic Bytes Validation
- PDF: Starts with `%PDF`
- DOCX: ZIP format starts with `PK` (0x504b)
- More secure than file extension validation

### Timeout Handling
- Implemented 30-second parse timeout using Promise.race pattern
- Prevents blocking the event loop with complex files

## File Structure
- `server/resumeParser.js` - Core parsing logic
- `server/server.js` - Upload endpoint `/api/resume/upload`

## API Response Format
```json
{
  "success": true,
  "parsed": {
    "rawText": "...",
    "structuredData": {
      "personalInfo": { "name": "...", "email": "...", "phone": "..." },
      "sections": [...],
      "rawText": "..."
    }
  }
}
```
