import { PDFDocument } from 'pdf-lib';

import { raceAbort, throwIfAborted } from '#lib/utils/abort.ts';

export type SplitMode = 'extract' | 'range' | 'per-page';

export interface SplitProgress {
  donePages: number;
  totalPages: number;
}

export interface SplitOutputFile {
  filename: string;
  bytes: Uint8Array;
  pageCount: number;
  label: string;
}

export interface SplitOptions {
  mode: SplitMode;
  /** Dipakai pada mode 'extract': nomor halaman 1-based yang dipilih */
  selectedPages?: number[];
  /** Dipakai pada mode 'range': string rentang seperti "1-3, 4-6" */
  rangeInput?: string;
}

/**
 * Ubah array nomor halaman terurut menjadi string ringkas, misal [1, 2, 3, 5] -> "1-3, 5".
 */
export function formatPageSelection(pages: number[]): string {
  if (pages.length === 0) return '';
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const parts: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    const curr = sorted[i];
    if (curr === prev + 1) {
      prev = curr;
      continue;
    }
    parts.push(start === prev ? `${start}` : `${start}-${prev}`);
    start = curr;
    prev = curr;
  }
  parts.push(start === prev ? `${start}` : `${start}-${prev}`);
  return parts.join(', ');
}

/**
 * Parse input teks seperti "1-3, 5" menjadi daftar nomor halaman 1-based unik.
 * Mengembalikan null jika format tidak valid atau di luar batas 1..totalPages.
 */
export function parsePageSelection(input: string, totalPages: number): number[] | null {
  const trimmed = input.trim();
  if (!trimmed) return [];

  const result = new Set<number>();
  const tokens = trimmed
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  for (const token of tokens) {
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end > totalPages || start > end) return null;
      for (let p = start; p <= end; p++) result.add(p);
      continue;
    }

    if (/^\d+$/.test(token)) {
      const page = Number(token);
      if (page < 1 || page > totalPages) return null;
      result.add(page);
      continue;
    }

    return null;
  }

  return [...result].sort((a, b) => a - b);
}

/**
 * Parse input retnang untuk mode 'range'. misal "1-3, 4-6" -> [[1,2,3], [4,5,6]]
 */
export function parsePageRanges(input: string, totalPages: number): number[][] | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const groups: number[][] = [];
  const tokens = trimmed
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  for (const token of tokens) {
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end > totalPages || start > end) return null;
      const pages: number[] = [];

      for (let p = start; p <= end; p++) pages.push(p);
      groups.push(pages);
      continue;
    }

    if (/^\d+$/.test(token)) {
      const page = Number(token);
      if (page < 1 || page > totalPages) return null;
      groups.push([page]);
      continue;
    }

    return null;
  }

  return groups.length > 0 ? groups : null;
}

/**
 * Pisahkan halaman PDF sesuai mode ('extract', 'range', atau 'per-page').
 * Mendukung pembatalan lewat AbortSignal: begitu dibatalkan,
 * fungsi ini langsung gagal dengan AbortError.
 */
export async function splitPdfFile(
  file: File,
  options: SplitOptions,
  onProgress?: (progress: SplitProgress) => void,
  signal?: AbortSignal
): Promise<SplitOutputFile[]> {
  return raceAbort(runSplit(file, options, onProgress, signal), signal);
}

async function runSplit(
  file: File,
  options: SplitOptions,
  onProgress?: (progress: SplitProgress) => void,
  signal?: AbortSignal
): Promise<SplitOutputFile[]> {
  throwIfAborted(signal);

  const buffer = await file.arrayBuffer();
  throwIfAborted(signal);

  const srcDoc = await PDFDocument.load(buffer);
  throwIfAborted(signal);

  const totalSrcPages = srcDoc.getPageCount();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'dokumen';

  let groups: { pages: number[]; suffix: string; label: string }[];

  if (options.mode === 'extract') {
    const pages = (options.selectedPages ?? []).filter((p) => p >= 1 && p <= totalSrcPages);
    if (pages.length === 0) throw new Error('Pilih minimal 1 halaman untuk dipisahkan.');
    groups = [
      {
        pages,
        suffix: 'split',
        label: `Halaman ${formatPageSelection(pages)}`
      }
    ];
  } else if (options.mode === 'range') {
    const parsed = parsePageRanges(options.rangeInput ?? '', totalSrcPages);
    if (!parsed) throw new Error('Format rentang halaman tidak valid. Contoh: 1-3, 4-6');
    groups = parsed.map((pages, idx) => ({
      pages,
      suffix: `bagian-${idx + 1}`,
      label: `Halaman ${formatPageSelection(pages)}`
    }));
  } else {
    const pages =
      options.selectedPages && options.selectedPages.length > 0
        ? options.selectedPages
        : Array.from({ length: totalSrcPages }, (_, i) => i + 1);
    groups = pages.map((page) => ({
      pages: [page],
      suffix: `hal-${page}`,
      label: `Halaman ${page}`
    }));
  }

  const totalWorkPages = groups.reduce((sum, g) => sum + g.pages.length, 0);
  const outputs: SplitOutputFile[] = [];
  let donePages = 0;

  for (const group of groups) {
    throwIfAborted(signal);

    const outDoc = await PDFDocument.create();

    const indices = group.pages.map((p) => p - 1);
    const copiedPages = await outDoc.copyPages(srcDoc, indices);
    throwIfAborted(signal);

    for (const page of copiedPages) {
      outDoc.addPage(page);
      donePages += 1;
      onProgress?.({
        donePages,
        totalPages: totalWorkPages
      });
    }

    const bytes = await outDoc.save();
    throwIfAborted(signal);

    outputs.push({
      filename: `${baseName}-${group.suffix}.pdf`,
      bytes,
      pageCount: outDoc.getPageCount(),
      label: group.label
    });
  }

  return outputs;
}
