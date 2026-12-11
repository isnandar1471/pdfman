import { PDFDocument } from 'pdf-lib';

/**
 * Baca jumlah halaman dari satu file PDF.
 * Melempar pesan error yang ramah jika file rusak atau terenkripsi.
 */
export async function readPdfPageCount(file: File): Promise<number> {
  try {
    const buffer = await file.arrayBuffer();
    const doc = await PDFDocument.load(buffer, {
      ignoreEncryption: false
    });
    return doc.getPageCount();
  } catch (err) {
    const message = err instanceof Error ? err.message.toLowerCase() : '';
    if (message.includes('encrypted')) {
      throw new Error('File ini terkunci password. PDFman belum bisa membukanya.', { cause: err });
    }
    throw new Error('PDFman tidak bisa membaca file ini &mdash; bukan PDF yang valid atau rusak.', {
      cause: err
    });
  }
}

/**
 * Picu unduhan file PDF di browser dari Uint8Array.
 */
export function downloadPdfBytes(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}
