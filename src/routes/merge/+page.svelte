<script lang="ts">
  import {
    ArrowDownOutline,
    ArrowUpOutline,
    CheckCircleSolid,
    DownloadOutline,
    PenOutline,
    ShieldCheckOutline,
    TrashBinOutline
  } from 'flowbite-svelte-icons';
  import type { PDFDocumentProxy } from 'pdfjs-dist';
  import { onDestroy, tick } from 'svelte';

  import { resolve } from '$app/paths';

  import AppFooter from '#lib/components/AppFooter.svelte';
  import AppHeader from '#lib/components/AppHeader.svelte';
  import DragHandleIcon from '#lib/components/DragHandleIcon.svelte';
  import FileDropzone from '#lib/components/FileDropzone.svelte';
  import PdfPageThumbnail from '#lib/components/PdfPageThumbnail.svelte';
  import { getToolById } from '#lib/data/tools.ts';
  import { downloadPdfBytes, readPdfPageCount } from '#lib/pdf/file.ts';
  import { mergePdfFiles, type PdfFileItem } from '#lib/pdf/merge.ts';
  import { openPdfForPreview } from '#lib/pdf/render.ts';
  import { formatFileSize } from '#lib/utils/format.ts';
  import { recordToolUsage } from '#lib/utils/recent-tools.ts';

  type Phase = 'empty' | 'workspace' | 'processing' | 'done';

  const tool = getToolById('merge');
  const MIN_FILES = 2;
  const DEFAULT_OUTPUT_FILENAME = 'gabungan-pdfman.pdf';

  /* State utama */

  let phase = $state<Phase>('empty');
  let items = $state<PdfFileItem[]>([]);

  /* State proses */

  let progressPercent = $state(0);
  let donePages = $state(0);
  let totalPages = $state(0);
  let mergeError = $state<string | null>(null);
  let abortController: AbortController | null = null;

  /* State hasil */

  let resultBytes = $state<Uint8Array | null>(null);
  let resultTotalPages = $state(0);
  let outputFilename = $state(DEFAULT_OUTPUT_FILENAME);

  /* State preview */

  const PREVIEW_LIMIT = 8;
  let previewDoc = $state.raw<PDFDocumentProxy | null>(null);
  let previewError = $state<string | null>(null);
  let showAllPages = $state(false);
  let previewRequestId = 0;

  const visiblePageCount = $derived(
    showAllPages ? resultTotalPages : Math.min(PREVIEW_LIMIT, resultTotalPages)
  );

  /* State UI */

  let addInput = $state<HTMLInputElement>();
  let dragIndex = $state<number | null>(null); // baris yang sedang di-drag (reorder)
  let fileDragOver = $state(false); // file dari luar sedang di-drag ke atas daftar
  let idCounter = 0;

  /* Turunan */

  const isLocked = $derived(phase === 'processing');
  const readyItems = $derived(items.filter((item) => item.status === 'ready'));
  const loadingCount = $derived(items.filter((item) => item.status === 'loading').length);
  const hasLoading = $derived(loadingCount > 0);
  const hasError = $derived(items.some((item) => item.status === 'error'));
  const sumPages = $derived(items.reduce((sum, item) => sum + (item.pageCount ?? 0), 0));
  const sumSize = $derived(items.reduce((sum, item) => sum + item.size, 0));
  const canMerge = $derived(
    phase === 'workspace' && readyItems.length >= MIN_FILES && !hasLoading && !hasError
  );

  const listHeading = $derived.by(() => {
    if (isLocked) return `Menggabungkan ${items.length} file…`;
    if (hasLoading) return `${items.length} file · PDFman memeriksa ${loadingCount} file…`;
    if (items.length < MIN_FILES) return `${items.length} file · tambah minimal 1 lagi`;
    if (hasError) return `${items.length} file · ada file yang gagal dibaca`;
    return `${items.length} file siap digabung`;
  });

  const finalFilename = $derived.by(() => {
    const clean = outputFilename.trim() || DEFAULT_OUTPUT_FILENAME;
    return clean.toLowerCase().endsWith('.pdf') ? clean : `${clean}.pdf`;
  });

  /* File */

  function isPdf(file: File) {
    return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  }

  async function addFiles(newFiles: File[]) {
    const pdfs = newFiles.filter(isPdf);
    if (!pdfs.length || isLocked) return;

    const mapped: PdfFileItem[] = pdfs.map((file) => ({
      id: `${Date.now()}-${idCounter++}-${file.name}`,
      file,
      name: file.name,
      size: file.size,
      pageCount: null,
      status: 'loading'
    }));

    items = [...items, ...mapped];
    mergeError = null;
    phase = 'workspace';

    await Promise.all(
      mapped.map(async (entry) => {
        try {
          const pageCount = await readPdfPageCount(entry.file);
          items = items.map((it) =>
            it.id === entry.id ? { ...it, pageCount, status: 'ready' } : it
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : 'PDFman gagal membaca file ini.';
          items = items.map((it) =>
            it.id === entry.id
              ? {
                  ...it,
                  status: 'error',
                  error: message
                }
              : it
          );
        }
      })
    );
  }

  function moveItem(from: number, to: number) {
    if (isLocked || from === to || to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    items = next;
  }

  function removeItem(id: string) {
    if (isLocked) return;

    items = items.filter((item) => item.id !== id);
    if (items.length === 0) resetAll();
  }

  /* Drag & drop: reorder baris (desktop) */

  function handleRowDragStart(event: DragEvent, index: number) {
    if (isLocked) {
      event.preventDefault();
      return;
    }

    dragIndex = index;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', items[index].id); // wajib untuk Firefox
    }
  }

  function handleRowDragOver(event: DragEvent, index: number) {
    if (dragIndex === null) return; // bukan reorder -> biar ditangani daftar (drop file)
    event.preventDefault();
    if (dragIndex !== index) {
      moveItem(dragIndex, index);
      dragIndex = index;
    }
  }

  function handleRowDragEnd() {
    dragIndex = null;
  }

  /* Drag & drop: file dari luar ke daftar */
  function isFileDrag(event: DragEvent) {
    return event.dataTransfer?.types.includes('Files') ?? false;
  }

  function handleListDragOver(event: DragEvent) {
    if (dragIndex !== null || isLocked || !isFileDrag(event)) return;
    event.preventDefault();
    fileDragOver = true;
  }

  function handleListDragLeave(event: DragEvent) {
    const related = event.relatedTarget as Node | null;
    if (!related || !(event.currentTarget as HTMLElement).contains(related)) {
      fileDragOver = false;
    }
  }

  function handleListDrop(event: DragEvent) {
    event.preventDefault();
    fileDragOver = false;
    if (dragIndex !== null) return; // ini drop hasil reorder
    void addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  /* Proses merge */

  async function startMerge() {
    if (!canMerge) return;

    phase = 'processing';
    progressPercent = 0;
    donePages = 0;
    totalPages = sumPages;
    mergeError = null;
    abortController = new AbortController();

    try {
      const result = await mergePdfFiles(
        readyItems,
        (progress) => {
          donePages = progress.donePages;
          totalPages = progress.totalPages;
          progressPercent =
            progress.totalPages > 0
              ? Math.round((progress.donePages / progress.totalPages) * 100)
              : Math.round((progress.doneFiles / progress.totalFiles) * 100);
        },
        abortController.signal
      );

      resultBytes = result.bytes;
      resultTotalPages = result.totalPages;
      recordToolUsage('merge');
      phase = 'done';
      await tick();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void loadPreview(result.bytes);
    } catch (err) {
      phase = 'workspace';
      if (err instanceof DOMException && err.name === 'AbortError') return;
      mergeError =
        err instanceof Error
          ? err.message
          : 'Aksi PDFman terhenti karena ada kendala saat menggabungkan file.';
    } finally {
      abortController = null;
    }
  }

  function cancelMerge() {
    abortController?.abort();
  }

  /* Hasil */

  async function loadPreview(bytes: Uint8Array) {
    const requestId = ++previewRequestId;
    previewError = null;
    try {
      const doc = await openPdfForPreview(bytes);
      // Abaikan hasil lama: pengguna sudah "Mulai baru", "Ubah pengaturan", atau menggabungkan ulang
      if (requestId !== previewRequestId || phase !== 'done') {
        void doc.loadingTask.destroy();
        return;
      }
      previewDoc = doc;
    } catch {
      if (requestId === previewRequestId) {
        previewError = 'Preview tidak bisa ditampilkan, tapi file hasil tetap bisa diunduh.';
      }
    }
  }

  function closePreview() {
    previewRequestId++; // batalkan permintaan preview yang masih berjalan
    void previewDoc?.loadingTask.destroy();
    previewDoc = null;
    previewError = null;
    showAllPages = false;
  }

  onDestroy(closePreview);

  function handleDownload() {
    if (!resultBytes) return;
    downloadPdfBytes(resultBytes, finalFilename);
  }

  function backToWorkspace() {
    closePreview();
    resultBytes = null;
    resultTotalPages = 0;
    phase = 'workspace';
  }

  function resetAll() {
    closePreview();
    abortController?.abort();
    phase = 'empty';
    items = [];
    resultBytes = null;
    resultTotalPages = 0;
    progressPercent = 0;
    donePages = 0;
    totalPages = 0;
    mergeError = null;
    outputFilename = DEFAULT_OUTPUT_FILENAME;
  }
</script>

{#snippet spinner(sizeClass: string)}
  <span
    class="inline-block {sizeClass} shrink-0 animate-spin rounded-full border-2 border-current
      border-t-transparent"
    aria-hidden="true"
  >
  </span>
{/snippet}

{#snippet privacyNote()}
  <p class="flex items-start gap-2 text-xs text-body">
    <ShieldCheckOutline width={14} height={14} class="mt-px shrink-0 text-[#047857]" />
    <span>PDFman bekerja di perangkatmu. Tak ada yang diupload.</span>
  </p>
{/snippet}

<svelte:head>
  <title>{tool.title} - PDFman</title>
</svelte:head>

<AppHeader />

<main class="mx-auto w-full max-w-md px-5 pt-5 pb-10 md:max-w-6xl md:px-8 md:pt-12 md:pb-24">
  <!-- Header halaman -->
  <nav aria-label="Breadcrumb" class="mb-2 text-xs text-heading md:mb-4 md:text-sm">
    <a href={resolve('/')} class="hover:text-brand-500">Markas</a>
    <span class="mx-1.5">/</span>
    <span>{tool.title}</span>
  </nav>
  <h1
    class="font-display text-[30px] leading-9 font-bold tracking-tight text-heading md:text-5xl
      md:leading-tight"
  >
    {tool.title}
  </h1>
  <p class="mt-2 text-base text-body md:text-lg">{tool.desc}</p>

  <div class="mt-6 md:mt-9">
    {#if phase === 'empty'}
      <!-- 1. Kosong -->
      <FileDropzone
        hint="Bisa pilih beberapa file sekaligus · Hanya format PDF"
        hintPlacement="below"
        showDivider
        icon="upload"
        dropTitle="Lepaskan, PDFman siap menangkap!"
        onFiles={(picked: File[]) => void addFiles(picked)}
      />
      <div class="mt-5">{@render privacyNote()}</div>
    {:else if phase === 'done' && resultBytes}
      <!-- 3. Selesai -->
      <div
        class="flex items-start gap-2.5 rounded-[10px] border border-emerald-200 bg-emerald-50 p-4"
      >
        <CheckCircleSolid width={20} height={20} class="shrink-0 text-emerald-600" />
        <p class="text-sm font-semibold wrap-anywhere text-emerald-900">
          Misi selesai! {readyItems.length} file disatukan menjadi {finalFilename} ({resultTotalPages}
          halaman).
        </p>
      </div>

      <div
        class="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_340px] md:items-start
          md:gap-8"
      >
        <aside
          class="rounded-xl border border-border bg-white p-5 md:sticky md:top-6 md:order-2 md:p-6"
        >
          <h2 class="font-display text-lg font-semibold text-heading md:text-xl">File hasil</h2>

          <div class="mt-4 flex flex-col gap-1.5">
            <label for="output-filename" class="text-sm font-medium text-slate-600">
              Nama file
            </label>
            <div class="relative">
              <input
                id="output-filename"
                bind:value={outputFilename}
                type="text"
                spellcheck="false"
                autocomplete="off"
                onfocus={(event) => event.currentTarget.select()}
                class="w-full rounded-lg border border-border-soft bg-white py-3 pr-10 pl-3 text-sm
                  text-heading transition-colors hover:border-brand-500 focus:border-brand-500
                  focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
              />
              <PenOutline
                width={16}
                height={16}
                class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
              />
            </div>
            <p class="text-xs text-body">
              Ubah nama sebelum mengunduh. ".pdf" ditambahkan otomatis.
            </p>
          </div>

          <dl class="mt-4 space-y-3.5 text-sm">
            <div class="flex items-center justify-between">
              <dt class="text-body">Halaman</dt>
              <dd class="font-semibold text-heading">{resultTotalPages}</dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-body">Ukuran</dt>
              <dd class="font-semibold text-heading">{formatFileSize(resultBytes.byteLength)}</dd>
            </div>
          </dl>

          <div class="mt-5 flex flex-col gap-3 border-t border-border pt-5">
            <button
              type="button"
              onclick={handleDownload}
              class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg
                bg-brand-500 px-5 py-3 text-sm font-medium text-white transition-colors
                hover:bg-brand-600"
            >
              <DownloadOutline width={18} height={18} />
              Unduh PDF
            </button>
            <button
              type="button"
              onclick={backToWorkspace}
              class="w-full cursor-pointer rounded-lg border border-border-soft bg-white px-5 py-3
                text-sm font-medium text-heading transition-colors hover:bg-surface"
            >
              Ubah pengaturan
            </button>

            <button
              type="button"
              onclick={resetAll}
              class="w-full cursor-pointer py-3 text-sm font-medium text-brand-500
                hover:text-brand-600"
            >
              Mulai baru
            </button>
          </div>
        </aside>

        <section class="md:order-1">
          <div class="flex items-baseline justify-between gap-3">
            <h2 class="font-display text-lg font-semibold text-heading md:text-xl">Preview</h2>
            {#if previewDoc}
              <p class="text-xs text-body md:text-sm">
                Menampilkan {visiblePageCount} dari {resultTotalPages} halaman
              </p>
            {/if}
          </div>

          {#if previewError}
            <p class="mt-4 rounded-lg bg-surface p-4 text-sm text-body">{previewError}</p>
          {:else if previewDoc}
            <div class="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
              {#each { length: visiblePageCount }, i (i)}
                <PdfPageThumbnail doc={previewDoc} pageNumber={i + 1} />
              {/each}
            </div>

            {#if visiblePageCount < resultTotalPages}
              <button
                type="button"
                onclick={() => (showAllPages = true)}
                class="mt-5 w-full cursor-pointer rounded-lg border border-border-soft bg-white px-4
                  py-2.5 text-sm font-medium text-heading transition-colors hover:bg-surface
                  md:w-auto"
              >
                Tampilkan semua halaman
              </button>
            {/if}
          {:else}
            <!-- Skeleton saat pdf.js sedang dimuat -->
            <div class="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
              {#each { length: Math.min(PREVIEW_LIMIT, resultTotalPages) }, i (i)}
                <div
                  class="aspect-3/4 animate-pulse rounded-lg border border-border bg-surface"
                ></div>
              {/each}
            </div>
          {/if}
        </section>
      </div>
    {:else}
      <!-- 2. Workspace (2a memuat, 2b guard, 2c memproses) -->
      <div
        class="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_340px] md:items-start md:gap-8"
      >
        <section>
          <div class="mb-4 flex items-center justify-between gap-3">
            <h2 class="font-display text-lg font-semibold text-heading md:text-xl">
              {listHeading}
            </h2>
            <button
              type="button"
              disabled={isLocked}
              onclick={() => addInput?.click()}
              class="shrink-0 cursor-pointer rounded-lg border border-border-soft bg-white px-3.5
                py-2 text-sm font-medium text-heading transition-colors hover:bg-surface
                disabled:cursor-not-allowed disabled:border-transparent disabled:bg-[#f1f5f9]
                disabled:text-muted"
            >
              <!-- eslint-disable-next-line svelte/no-useless-mustaches -->
              + Tambah<span class="hidden md:inline">{' '}file</span>
            </button>
            <input
              bind:this={addInput}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              class="hidden"
              onchange={(event) => {
                void addFiles(Array.from(event.currentTarget.files ?? []));
                event.currentTarget.value = '';
              }}
            />
          </div>

          <ul
            class={[
              'space-y-3 rounded-xl transition',
              fileDragOver &&
                'bg-brand-50 outline-2 outline-offset-4 outline-brand-500 outline-dashed'
            ]}
            ondragover={handleListDragOver}
            ondragleave={handleListDragLeave}
            ondrop={handleListDrop}
          >
            {#each items as item, i (item.id)}
              <li
                draggable={isLocked ? 'false' : 'true'}
                ondragstart={(event) => handleRowDragStart(event, i)}
                ondragover={(event) => handleRowDragOver(event, i)}
                ondragend={handleRowDragEnd}
                class={[
                  `flex items-center gap-3 rounded-[10px] border p-3 transition md:gap-4 md:px-5
                  md:py-4`,
                  dragIndex === i
                    ? 'border-brand-500 bg-brand-50 shadow-lg ring-1 ring-brand-500'
                    : 'border-border bg-white',
                  !isLocked && 'md:cursor-grab',
                  isLocked && 'opacity-50'
                ]}
              >
                <!-- Handle drag (desktop) -->

                <DragHandleIcon class="hidden h-4 w-4 shrink-0 text-muted md:block" />
                <span class="hidden w-3 shrink-0 text-sm text-body md:block">{i + 1}</span>

                <span
                  class="flex h-10 w-8 shrink-0 items-center justify-center rounded-md bg-rose-50
                    text-[8px] font-bold text-rose-700"
                >
                  PDF
                </span>

                <div class="min-w-0 flex-1">
                  <p
                    class="truncate text-sm font-semibold text-heading md:text-base"
                    title={item.name}
                  >
                    {item.name}
                  </p>
                  {#if item.status === 'loading'}
                    <p class="mt-0.5 flex items-center gap-1.5 text-xs text-body md:text-sm">
                      <span class="text-brand-500">{@render spinner('h-3 w-3')}</span>
                      {formatFileSize(item.size)} · Membaca file…
                    </p>
                  {:else if item.status === 'error'}
                    <p class="mt-0.5 text-xs text-red-600 md:text-sm">{item.error}</p>
                  {:else}
                    <p class="mt-0.5 text-xs text-body md:text-sm">
                      {item.pageCount} halaman · {formatFileSize(item.size)}
                    </p>
                  {/if}
                </div>

                <!-- Panah urutan (mobile) -->
                <div class="flex shrink-0 items-center gap-1 md:hidden">
                  <button
                    type="button"
                    aria-label="Naikkan {item.name}"
                    disabled={isLocked || i === 0}
                    onclick={() => moveItem(i, i - 1)}
                    class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border
                      border-border text-heading transition-colors hover:bg-surface
                      disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowUpOutline width={14} height={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Turunkan {item.name}"
                    disabled={isLocked || i === items.length - 1}
                    onclick={() => moveItem(i, i + 1)}
                    class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border
                      border-border text-heading transition-colors hover:bg-surface
                      disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowDownOutline width={14} height={14} />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Hapus {item.name}"
                  disabled={isLocked}
                  onclick={() => removeItem(item.id)}
                  class="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg
                    text-body transition-colors hover:bg-red-50 hover:text-red-600
                    disabled:cursor-not-allowed disabled:hover:bg-transparent
                    disabled:hover:text-body"
                >
                  <TrashBinOutline width={18} height={18} />
                </button>
              </li>
            {/each}
          </ul>

          <p class="mt-4 text-sm text-body">
            {#if isLocked}
              Daftar dikunci selama proses · Halaman {donePages} dari {totalPages}
            {:else if hasLoading}
              PDFman sedang memeriksa file di perangkatmu. Urutan sudah bisa diatur sambil menunggu.
            {:else if items.length < MIN_FILES}
              Tambahkan file lain lewat "+ Tambah file" atau drop langsung ke daftar ini.
            {:else}
              <span class="md:hidden">Gunakan tombol panah untuk mengubah urutan file.</span>
              <span class="hidden md:inline">
                Drag baris untuk mengubah urutan. Urutan dari atas ke bawah = urutan di PDF hasil.
              </span>
            {/if}
          </p>
        </section>

        <!-- Kartu Ringkasan -->
        <aside class="rounded-xl border border-border bg-white p-5 md:sticky md:top-6 md:p-6">
          <h2 class="font-display text-lg font-semibold text-heading md:text-xl">Ringkasan</h2>

          <dl class="mt-4 space-y-3.5 text-sm">
            <div class="flex items-center justify-between">
              <dt class="text-body">Jumlah file</dt>
              <dd class="font-semibold text-heading">
                {items.length}
              </dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-body">Total halaman</dt>
              <dd class="font-semibold text-heading">{hasLoading ? 'Menghitung…' : sumPages}</dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-body">Total ukuran</dt>
              <dd class="font-semibold text-heading">{formatFileSize(sumSize)}</dd>
            </div>
          </dl>

          <div class="mt-5 flex flex-col gap-3 border-t border-border pt-5">
            <button
              type="button"
              disabled={!canMerge}
              onclick={startMerge}
              class={[
                `flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm
                font-medium transition-colors`,
                isLocked
                  ? 'cursor-wait bg-brand-500 text-white'
                  : `cursor-pointer bg-brand-500 text-white hover:bg-brand-600
                    disabled:cursor-not-allowed disabled:bg-[#f1f5f9] disabled:text-muted`
              ]}
            >
              {#if isLocked}
                {@render spinner('h-4 w-4')}
                Menggabungkan… {progressPercent}%
              {:else if hasLoading}
                Membaca file…
              {:else}
                Gabungkan PDF
              {/if}
            </button>

            {#if isLocked}
              <div class="h-1.5 w-full overflow-hidden rounded-full bg-[#e0e7ff]">
                <div
                  class="h-full rounded-full bg-brand-500 transition-[width] duration-200"
                  style="width: {progressPercent}%;"
                ></div>
              </div>
              <button
                type="button"
                onclick={cancelMerge}
                class="w-fit cursor-pointer rounded-lg border border-border-soft bg-white px-3.5
                  py-2 text-sm font-medium text-heading transition-colors hover:bg-surface"
              >
                Batal
              </button>
            {:else if !hasLoading && items.length < MIN_FILES}
              <p class="text-center text-xs text-body">Butuh minimal 2 file untuk digabung.</p>
            {:else if hasError}
              <p class="text-center text-xs text-red-600">
                Hapus file yang gagal dibaca dulu sebelum menggabungkan.
              </p>
            {/if}

            {#if mergeError}
              <p class="rounded-lg bg-red-50 p-3 text-xs text-red-700">{mergeError}</p>
            {/if}

            {@render privacyNote()}
          </div>
        </aside>
      </div>
    {/if}
  </div>
</main>

<AppFooter />
