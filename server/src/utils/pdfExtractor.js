import { PDFParse } from 'pdf-parse';
import { ValidationError } from './AppError.js';

const PDF_PARSE_TIMEOUT_MS = 10_000;
const MAX_RAW_TEXT_CHARS = 250_000;
const MIN_MEANINGFUL_CHARS = 20;

/**
 * Strips invisible/control characters, neutralizes delimiter tags, and
 * collapses repetitive spam lines so untrusted PDF text cannot overload
 * memory or break out of LLM prompt boundaries.
 */
export function sanitizePdfText(rawText) {
  let cleaned = String(rawText || '')
    // Remove control chars (keep \n, \r, \t) and invisible Unicode formatting/RTL override chars
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
    // Neutralize XML-like tags that could break prompt delimiters
    .replace(/<\/?(?:pdf_data|system|instruction|assistant|user)[^>]*>/gi, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]{3,}/g, ' ')
    .replace(/\n{4,}/g, '\n\n');

  // Deduplicate identical spam lines repeated more than 4 times
  const lineCounts = new Map();
  const dedupedLines = [];
  for (const line of cleaned.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.length >= 12) {
      const count = (lineCounts.get(trimmed) || 0) + 1;
      lineCounts.set(trimmed, count);
      if (count > 4) continue;
    }
    dedupedLines.push(line);
  }

  return dedupedLines.join('\n').trim();
}

/**
 * Parses a PDF buffer with a strict timeout and text-size cap to defend
 * against CPU/memory exhaustion (PDF decompression bombs) and prompt injection.
 */
export async function extractSafeTextFromPdfBuffer(fileBuffer) {
  if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
    throw new ValidationError('PDF file is required');
  }

  const parser = new PDFParse({ data: fileBuffer });
  let timeoutId;

  try {
    const parsePromise = parser.getText();
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new ValidationError('PDF took too long to process. Please upload a smaller or simpler PDF.'));
      }, PDF_PARSE_TIMEOUT_MS);
    });

    const parsed = await Promise.race([parsePromise, timeoutPromise]);
    const rawText = String(parsed?.text || '');

    if (rawText.length > MAX_RAW_TEXT_CHARS) {
      throw new ValidationError('PDF contains too much text to process safely. Please upload a shorter section.');
    }

    const sanitized = sanitizePdfText(rawText);
    if (sanitized.length < MIN_MEANINGFUL_CHARS) {
      throw new ValidationError('Could not extract enough readable text from the PDF');
    }

    return sanitized;
  } finally {
    clearTimeout(timeoutId);
    if (typeof parser.destroy === 'function') {
      await parser.destroy().catch(() => {});
    }
  }
}

