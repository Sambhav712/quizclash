import multer from 'multer';
import { ValidationError } from '../utils/AppError.js';

const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB per PDF spec
const PDF_MAGIC_HEADER = Buffer.from('%PDF-');

const storage = multer.memoryStorage();

const pdfUpload = multer({
  storage,
  limits: {
    fileSize: MAX_PDF_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === 'application/pdf' || file.mimetype === 'application/x-pdf';
    const isPdfExt = String(file.originalname || '').toLowerCase().endsWith('.pdf');
    if (isPdfMime || (file.mimetype === 'application/octet-stream' && isPdfExt)) {
      return cb(null, true);
    }
    return cb(new ValidationError('Only PDF files are allowed'));
  },
});

export const uploadSinglePdf = pdfUpload.single('file');

export function verifyPdfMagicBytes(req, _res, next) {
  if (!req.file || !req.file.buffer) {
    return next(new ValidationError('PDF file is required'));
  }

  const header = req.file.buffer.subarray(0, PDF_MAGIC_HEADER.length);
  if (!header.equals(PDF_MAGIC_HEADER)) {
    return next(new ValidationError('Invalid PDF file signature'));
  }

  return next();
}

