<script lang="ts">
  import type { PDFDocumentProxy } from 'pdfjs-dist';

  import { renderPageThumbnail } from '#lib/pdf/render.ts';

  interface Props {
    doc: PDFDocumentProxy;
    pageNumber: number;
    width?: number;
  }

  let { doc, pageNumber, width = 200 }: Props = $props();

  let canvas = $state<HTMLCanvasElement>();
  let status = $state<'idle' | 'rendering' | 'done' | 'error'>('idle');

  // Render hanya saat thumbnail mendekati area layar
  $effect(() => {
    const element = canvas;
    if (!element) return;

    let cancelled = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        status = 'rendering';
        renderPageThumbnail(doc, pageNumber, element, width).then(
          () => {
            if (!cancelled) status = 'done';
          },
          () => {
            if (!cancelled) status = 'error';
          }
        );
      },
      { rootMargin: '200px' }
    );

    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  });
</script>

<figure class="flex flex-col items-center gap-2">
  <div class="relative aspect-3/4 w-full overflow-hidden rounded-lg border border-border bg-white">
    <canvas
      bind:this={canvas}
      class={['h-full w-full object-contain', status !== 'done' && 'opacity-0']}
    ></canvas>

    {#if status === 'error'}
      <p
        class="absolute inset-0 flex items-center justify-center p-2 text-center text-xs text-body"
      >
        Gagal memuat halaman
      </p>
    {:else if status !== 'done'}
      <div class="absolute inset-0 animate-pulse bg-surface"></div>
    {/if}
  </div>
  <figcaption class="text-xs text-body">Hal. {pageNumber}</figcaption>
</figure>
