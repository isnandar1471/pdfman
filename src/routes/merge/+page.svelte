<script lang="ts">
  import FileDropzone from '#lib/components/FileDropzone.svelte';
  import ToolPageLayout from '#lib/components/ToolPageLayout.svelte';
  import {
    ArrowDownOutline,
    ArrowUpOutline,
    CheckCircleSolid,
    DownloadOutline,
    TrashBinOutline
  } from 'flowbite-svelte-icons';
  import {
    downloadPdfBytes,
    formatFileSize,
    inspectPdfFile,
    mergePdfFiles,
    type PdfFileItem
  } from '#lib/pdf/merge.ts';
  import { resolve } from '$app/paths';

  const steps = ['Pilih file', 'Atur urutan', 'Proses', 'Unduh'];

  let activeStep = $state(0);
  let files = $state<File[]>([]);
  let items = $state<PdfFileItem[]>([]);

  // State proses merge (Step 2)
  let progressPercent = $state(0);
  let donePages = $state(0);
  let totalPages = $state(0);
  let mergeError = $state<string | null>(null);
  let abortController: AbortController | null = null;

  // State hasil (Step 3)
  let resultBytes = $state<Uint8Array | null>(null);
  let resultTotalPages = $state(0);
  let outputFilename = $state('gabungan-pdfman.pdf');

  // Input tersembunyi untuk tombol "+ Tambah" di Step 1
  let addInput = $state<HTMLInputElement>();

  const readyItems = $derived(items.filter((item) => item.status === 'ready'));
  const hasLoading = $derived(items.some((item) => item.status === 'loading'));
  const hasError = $derived(items.some((item) => item.status === 'error'));
  const sumPages = $derived(items.reduce((sum, item) => sum + (item.pageCount ?? 0), 0));
  const sumSize = $derived(items.reduce((sum, item) => sum + item.size, 0));

  async function loadPdfItems(newFiles: File[], append = false) {
    const startIndex = append ? items.length : 0;
    const mapped: PdfFileItem[] = newFiles.map((file, i) => ({
      id: `${Date.now()}-${startIndex + i}-${file.name}`,
      file,
      name: file.name,
      size: file.size,
      pageCount: null,
      status: 'loading'
    }));

    items = append ? [...items, ...mapped] : mapped;

    await Promise.all(
      mapped.map(async (entry) => {
        try {
          const pageCount = await inspectPdfFile(entry.file);
          items = items.map((it) =>
            it.id === entry.id ? { ...it, pageCount, status: 'ready' } : it
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : 'PDFman gagal membaca file ini.';
          items = items.map((it) =>
            it.id === entry.id ? { ...it, status: 'error', error: message } : it
          );
        }
      })
    );
  }

  async function goToArrangeStep() {
    if (files.length < 2) return;
    activeStep = 1;
    await loadPdfItems(files, false);
  }

  function handleAddMoreFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    const picked = Array.from(fileList);
    files = [...files, ...picked];
    void loadPdfItems(picked, true);
  }

  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    items = next;
  }

  function removeItem(id: string) {
    items = items.filter((item) => item.id !== id);
    files = items.map((item) => item.file);
    if (items.length === 0) {
      activeStep = 0;
    }
  }

  async function startMerge() {
    if (readyItems.length < 2 || hasLoading || hasError) return;

    activeStep = 2;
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
      activeStep = 3;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        activeStep = 1;
        return;
      }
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

  function handleDownload() {
    if (!resultBytes) return;
    const cleanName = outputFilename.trim() || 'gabungan-pdfman.pdf';
    const finalName = cleanName.toLowerCase().endsWith('.pdf') ? cleanName : `${cleanName}.pdf`;
    downloadPdfBytes(resultBytes, finalName);
  }

  function resetAll() {
    activeStep = 0;
    files = [];
    items = [];
    resultBytes = null;
    resultTotalPages = 0;
    progressPercent = 0;
    donePages = 0;
    totalPages = 0;
    mergeError = null;
  }

  /*** MOCK DATA ***/

  // function createMockFile(name: string, sizeBytes: number): File {
  // 	// Isi byte dummy secukupnya; untuk tampilan UI kita hanya butuh objek File yang valid
  // 	const file = new File(['%PDF-1.4 mock'], name, { type: 'application/pdf' });
  // 	// Override getter `size` agar formatFileSize() menampilkan ukuran sesuai desain (misal 1,4 MB)
  // 	Object.defineProperty(file, 'size', { value: sizeBytes });
  // 	return file;
  // }

  // function createMockItems(): PdfFileItem[] {
  // 	const mocks = [
  // 		{ name: 'laporan-q1.pdf', size: 1_400_000, pageCount: 8, status: 'ready' as const },
  // 		{ name: 'laporan-q2.pdf', size: 1_900_000, pageCount: 10, status: 'ready' as const },
  // 		{ name: 'lampiran.pdf', size: 900_000, pageCount: 6, status: 'ready' as const }
  // 		// Contoh jika ingin test tampilan loading atau error per item:
  // 		// { name: 'rusak.pdf', size: 320_000, pageCount: null, status: 'error' as const, error: 'File bukan PDF yang valid atau rusak.' }
  // 	];

  // 	return mocks.map((m, i) => ({
  // 		id: `mock-${i}-${m.name}`,
  // 		file: createMockFile(m.name, m.size),
  // 		name: m.name,
  // 		size: m.size,
  // 		pageCount: m.pageCount,
  // 		status: m.status,
  // 		error: 'error' in m && typeof m.error === 'string' ? m.error : undefined
  // 	}));
  // }
  // // Ganti ke null kalau mau test alur normal dari Step 0, atau isi 1 / 2 / 3
  // const DEV_FORCE_STEP: number | null = 1;

  // onMount(() => {
  // 	if (!dev) return;
  // 	const params = new URLSearchParams(window.location.search);
  // 	const stepParam = params.get('step');
  // 	const targetStep = stepParam !== null ? Number(stepParam) : DEV_FORCE_STEP;
  // 	if (targetStep === null || Number.isNaN(targetStep)) return;
  // 	if (targetStep === 1) {
  // 		const mockItems = createMockItems();
  // 		items = mockItems;
  // 		files = mockItems.map((m) => m.file);
  // 		activeStep = 1;
  // 	} else if (targetStep === 2) {
  // 		const mockItems = createMockItems();
  // 		items = mockItems;
  // 		files = mockItems.map((m) => m.file);
  // 		progressPercent = 62;
  // 		donePages = 15;
  // 		totalPages = 24;
  // 		mergeError = params.has('error') ? 'File dilindungi password dan belum bisa digabung.' : null;
  // 		activeStep = 2;
  // 	} else if (targetStep === 3) {
  // 		const mockItems = createMockItems();
  // 		items = mockItems;
  // 		files = mockItems.map((m) => m.file);
  // 		resultBytes = new Uint8Array(16); // cukup non-null agar blok {#if activeStep === 3 && resultBytes} tampil
  // 		resultTotalPages = 24;
  // 		outputFilename = 'gabungan-pdfman.pdf';
  // 		activeStep = 3;
  // 	}
  // });

  /*** MOCK DATA ***/
</script>

<svelte:head>
  <title>Merge PDF - PDFman</title>
</svelte:head>

<ToolPageLayout
  title="Merge PDF"
  description="Gabungkan beberapa file PDF menjadi satu dokumen."
  {steps}
  {activeStep}
>
  {#if activeStep === 0}
    <FileDropzone bind:files />
  {:else if activeStep === 1}
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <p class="text-sm font-semibold text-heading">
          {#if hasLoading}
            Memeriksa {items.length} file&hellip;
          {:else}
            {items.length} file siap beraksi
          {/if}
        </p>
        <button
          type="button"
          class="rounded-lg border border-border-soft bg-white px-3 py-1.5 text-xs font-semibold text-heading transition-colors hover:bg-surface"
          onclick={() => addInput?.click()}
        >
          + Tambah
        </button>
        <input
          bind:this={addInput}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          class="hidden"
          onchange={(event) => {
            handleAddMoreFiles(event.currentTarget.files);
            event.currentTarget.value = '';
          }}
        />
      </div>

      <ul class="space-y-2.5">
        {#each items as item, i (item.id)}
          <li class="flex items-center gap-3 rounded-xl border border-border bg-white p-3">
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-icon-bg text-[10px] font-bold text-brand-500"
            >
              PDF
            </span>

            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-heading">{item.name}</p>
              {#if item.status === 'loading'}
                <p class="text-xs text-body">
                  {formatFileSize(item.size)} &middot; Membaca file&hellip;
                </p>
              {:else if item.status === 'error'}
                <p class="text-xs text-red-600">{item.error}</p>
              {:else}
                <p class="text-xs text-body">
                  {item.pageCount} hal &middot; {formatFileSize(item.size)}
                </p>
              {/if}
            </div>

            <div class="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Naikkan {item.name}"
                disabled={i === 0}
                class="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-body transition-colors hover:bg-surface hover:text-heading disabled:cursor-not-allowed disabled:opacity-40"
                onclick={() => moveItem(i, -1)}
              >
                <ArrowUpOutline width={14} height={14} />
              </button>
              <button
                type="button"
                aria-label="Turunkan {item.name}"
                disabled={i === items.length - 1}
                class="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-body transition-colors hover:bg-surface hover:text-heading disabled:cursor-not-allowed disabled:opacity-40"
                onclick={() => moveItem(i, 1)}
              >
                <ArrowDownOutline width={14} height={14} />
              </button>
              <button
                type="button"
                aria-label="Hapus {item.name}"
                class="flex h-8 w-8 items-center justify-center rounded-lg text-body transition-colors hover:bg-red-50 hover:text-red-600"
                onclick={() => removeItem(item.id)}
              >
                <TrashBinOutline width={16} height={16} />
              </button>
            </div>
          </li>
        {/each}
      </ul>

      <div
        class="grid grid-cols-3 gap-2 rounded-xl border border-border bg-surface p-3 text-center"
      >
        <div>
          <p class="text-[11px] text-body">Jumlah file</p>
          <p class="mt-0.5 text-sm font-bold text-heading">{items.length}</p>
        </div>
        <div>
          <p class="text-[11px] text-body">Total halaman</p>
          <p class="mt-0.5 text-sm font-bold text-heading">
            {#if hasLoading}
              Menghitung&hellip;
            {:else}
              {sumPages}
            {/if}
          </p>
        </div>
        <div>
          <p class="text-[11px] text-body">Total ukuran</p>
          <p class="mt-0.5 text-sm font-bold text-heading">{formatFileSize(sumSize)}</p>
        </div>
      </div>
    </div>
  {:else if activeStep === 2}
    <div class="rounded-2xl border border-border bg-white p-6 text-center">
      {#if mergeError}
        <p class="font-display text-base font-bold text-red-600">Misi gagal dijalankan</p>
        <p class="mt-2 text-sm text-body">{mergeError}</p>
      {:else}
        <p class="font-display text-base font-bold text-heading">PDFman sedang beraksi&hellip;</p>
        <p class="mt-1 text-xs text-body">
          {progressPercent}% &middot; Halaman {donePages} dari {totalPages}
        </p>

        <div class="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-surface">
          <div
            class="h-full rounded-full bg-brand-500 transition-[width] duration-200"
            style="width: {progressPercent}%;"
          ></div>
        </div>
      {/if}
    </div>
  {:else if activeStep === 3 && resultBytes}
    <div class="space-y-4">
      <div class="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <CheckCircleSolid width={22} height={22} class="shrink-0 text-emerald-600" />
        <p class="text-sm font-semibold text-emerald-900">
          Misi selesai! {readyItems.length} file berhasil disatukan.
        </p>
      </div>

      <div class="space-y-3 rounded-xl border border-border bg-white p-4 text-sm">
        <div class="flex items-center justify-between gap-4">
          <span class="text-body">Nama file</span>
          <input
            type="text"
            bind:value={outputFilename}
            aria-label="Nama file hasil"
            class="w-44 rounded-lg border border-border px-2.5 py-1 text-right font-medium text-heading focus:border-brand-500 focus:outline-none"
          />
        </div>
        <div class="flex items-center justify-between">
          <span class="text-body">Halaman</span>
          <span class="font-semibold text-heading">{resultTotalPages}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-body">Ukuran</span>
          <span class="font-semibold text-heading">{formatFileSize(resultBytes.byteLength)}</span>
        </div>
      </div>
    </div>
  {/if}

  {#snippet actions()}
    {#if activeStep === 0}
      <button
        type="button"
        disabled={files.length < 2}
        onclick={goToArrangeStep}
        class="w-full rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-muted"
      >
        Lanjut: atur urutan &rarr;
      </button>
    {:else if activeStep === 1}
      <div class="flex flex-col gap-2.5">
        <button
          type="button"
          disabled={readyItems.length < 2 || hasLoading || hasError}
          onclick={startMerge}
          class="w-full rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-muted"
        >
          {#if hasLoading}
            Membaca file&hellip;
          {:else}
            Gabungkan PDF ({readyItems.length} file)
          {/if}
        </button>
        <button
          type="button"
          onclick={() => (activeStep = 0)}
          class="w-full rounded-lg border border-border-soft bg-white px-5 py-2.5 text-sm font-medium text-heading transition-colors hover:bg-surface"
        >
          &larr; Ganti file
        </button>
      </div>
    {:else if activeStep === 2}
      {#if mergeError}
        <button
          type="button"
          onclick={() => (activeStep = 1)}
          class="w-full rounded-lg border border-border-soft bg-white px-5 py-3 text-sm font-medium text-heading transition-colors hover:bg-surface"
        >
          &larr; Kembali ke daftar file
        </button>
      {:else}
        <button
          type="button"
          onclick={cancelMerge}
          class="w-full rounded-lg border border-border-soft bg-white px-5 py-3 text-sm font-medium text-heading transition-colors hover:bg-surface"
        >
          Batal
        </button>
      {/if}
    {:else if activeStep === 3}
      <div class="flex flex-col gap-2.5">
        <button
          type="button"
          onclick={handleDownload}
          class="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
        >
          <DownloadOutline width={18} height={18} />
          Unduh PDF
        </button>
        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onclick={resetAll}
            class="rounded-lg border border-border-soft bg-white px-4 py-2.5 text-sm font-medium text-heading transition-colors hover:bg-surface"
          >
            Ulangi misi
          </button>
          <!-- eslint-disable svelte/no-navigation-without-resolve -->
          <a
            href={`${resolve('/')}#tools`}
            class="flex items-center justify-center rounded-lg border border-border-soft bg-white px-4 py-2.5 text-sm font-medium text-heading transition-colors hover:bg-surface"
          >
            Misi lain
          </a>
          <!-- eslint-enable svelte/no-navigation-without-resolve -->
        </div>
      </div>
    {/if}
  {/snippet}
</ToolPageLayout>
