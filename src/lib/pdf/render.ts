import type * as Pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

let pdfjsPromise: Promise<typeof Pdfjs> | null = null;

/**
 * Muat pdf.js hanya saat dibutuhkan (dan hanya di browser),
 * supaya tidak ikut dijalankan saat SSR dan tidak memperberat halaman lain.
 */
function loadPdfjs(): Promise<typeof Pdfjs> {
  pdfjsPromise ??= import('pdfjs-dist').then((pdfjs) => {
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    return pdfjs;
  });
  return pdfjsPromise;
}

/**
 * Buka PDF dari byte untuk keperluan preview.
 * pdf.js memindahkan (transfer) buffer ke worker sehingga buffer aslinya jadi kosong,
 * jadi yang dikirim adalah salinan agar `bytes` tetap utuh untuk diunduh.
 */
export async function openPdfForPreview(bytes: Uint8Array): Promise<Pdfjs.PDFDocumentProxy> {
  const pdfjs = await loadPdfjs();
  return pdfjs.getDocument({ data: bytes.slice() }).promise;
}

/**
 * Render satu halaman (mulai dari 1) ke canvas dengan lebar target dalam CSS pixel.
 */
export async function renderPageThumbnail(
  doc: Pdfjs.PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  targetWidth: number
): Promise<void> {
  const page = await doc.getPage(pageNumber);
  const baseViewport = page.getViewport({ scale: 1 });
  const pixelRatio = window.devicePixelRatio || 1;
  const viewport = page.getViewport({ scale: (targetWidth / baseViewport.width) * pixelRatio });

  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);

  await page.render({ canvas, viewport }).promise;
  page.cleanup();
}
