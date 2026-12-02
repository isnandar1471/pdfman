import { PDFDocument } from 'pdf-lib';

export interface PdfFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number | null;
  status: 'loading' | 'ready' | 'error';
  error?: string;
}

export interface MergeProgress {
  doneFiles: number;
  totalFiles: number;
  donePages: number;
  totalPages: number;
}

export interface MergeResult {
  bytes: Uint8Array;
  totalPages: number;
}

/**
 * Format ukuran byte menjadi teks ringkas (KB / MB).
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

/**
 * Baca jumlah halaman dari satu file PDF.
 * Melempar pesan error yang ramah jika file rusak atau terenkripsi.
 */
export async function inspectPdfFile(file: File): Promise<number> {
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
 * Gabungkan daftar file PDF sesuai urutan array `items`.
 * Mendukung pembatalan lewat AbortSignal.
 */
export async function mergePdfFiles(
  items: PdfFileItem[],
  onProgress?: (progress: MergeProgress) => void,
  signal?: AbortSignal
): Promise<MergeResult> {
  const totalFiles = items.length;
  const totalPages = items.reduce((sum, item) => sum + (item.pageCount ?? 0), 0);
  const mergedDoc = await PDFDocument.create();

  let donePages = 0;

  for (let i = 0; i < totalFiles; i++) {
    if (signal?.aborted) throw new DOMException('Proses dibatalkan.', 'AbortError');

    const item = items[i];
    const buffer = await item.file.arrayBuffer();
    const srcDoc = await PDFDocument.load(buffer);
    const pageIndices = srcDoc.getPageIndices();
    const copiedPages = await mergedDoc.copyPages(srcDoc, pageIndices);

    for (const page of copiedPages) {
      mergedDoc.addPage(page);
    }

    donePages += pageIndices.length;
    onProgress?.({
      doneFiles: i + 1,
      totalFiles,
      donePages,
      totalPages: totalPages || donePages
    });
  }

  if (signal?.aborted) throw new DOMException('Proses dibatalkan.', 'AbortError');

  const bytes = await mergedDoc.save();
  return {
    bytes,
    totalPages: mergedDoc.getPageCount()
  };
}

/**
 * Picu unduhan file PDF di browser dari Uint8Array.
 */
export function downloadPdfBytes(bytes: Uint8Array, filename = 'gabungan-pdfman.pdf'): void {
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
