import fs from 'fs';
import path from 'path';
import * as pdfModule from 'pdf-parse';
import mammoth from 'mammoth';
import WordExtractor from 'word-extractor';

/**
 * Service to extract clean plain text from PDF, DOCX, and DOC resume files.
 */
class ExtractionService {
  /**
   * Extract text from a file based on its extension or mimetype
   * @param {string} filePath - Absolute path to the file on disk
   * @param {string} [mimetype] - Optional MIME type
   * @param {string} [originalName] - Original file name to determine extension
   * @returns {Promise<{ text: string, wordCount: number, pageCount: number, isScanned: boolean, error?: string, warning?: string }>}
   */
  async extractText(filePath, mimetype = '', originalName = '') {
    if (!fs.existsSync(filePath)) {
      throw new Error('File does not exist on disk for text extraction');
    }

    const ext = path.extname(originalName || filePath).toLowerCase();
    let rawText = '';
    let pageCount = 1;

    try {
      if (ext === '.pdf' || mimetype === 'application/pdf') {
        const fileBuffer = fs.readFileSync(filePath);

        // Support both pdf-parse v2 (PDFParse class) and v1 (function)
        if (pdfModule.PDFParse) {
          const parser = new pdfModule.PDFParse({ data: fileBuffer });
          const textResult = await parser.getText();
          rawText = textResult?.text || '';
          pageCount = textResult?.total || 1;
          if (typeof parser.destroy === 'function') {
            await parser.destroy();
          }
        } else if (typeof pdfModule.default === 'function') {
          const pdfData = await pdfModule.default(fileBuffer);
          rawText = pdfData.text || '';
          pageCount = pdfData.numpages || 1;
        } else {
          rawText = fileBuffer.toString('utf8');
        }
      } else if (
        ext === '.docx' ||
        mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        const result = await mammoth.extractRawText({ path: filePath });
        rawText = result.value || '';
        pageCount = 1;
      } else if (
        ext === '.doc' ||
        mimetype === 'application/msword'
      ) {
        const extractor = new WordExtractor();
        const extracted = await extractor.extract(filePath);
        rawText = extracted.getBody() || '';
        pageCount = 1;
      } else {
        // Fallback: try reading as plain text
        rawText = fs.readFileSync(filePath, 'utf8');
      }

      // Clean up whitespace
      const cleanedText = rawText
        .replace(/\r\n/g, '\n')
        .replace(/\t/g, ' ')
        .replace(/[ \u00A0]+/g, ' ')
        .trim();

      // Count words
      const words = cleanedText ? cleanedText.split(/\s+/).filter(Boolean) : [];
      const wordCount = words.length;

      // Scanned document detection: If file has pages but virtually no selectable text
      const isScanned = wordCount < 15;

      return {
        text: cleanedText,
        wordCount,
        pageCount,
        isScanned,
        warning: isScanned
          ? 'Low selectable text detected. If this is a scanned document or image-only PDF, text extraction may be incomplete.'
          : null,
      };
    } catch (err) {
      console.error('Error during file text extraction:', err);
      return {
        text: '',
        wordCount: 0,
        pageCount: 0,
        isScanned: false,
        error: err.message || 'Failed to parse file text',
      };
    }
  }
}

export const extractionService = new ExtractionService();
export default extractionService;
