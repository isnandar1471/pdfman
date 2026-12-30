<script lang="ts">
  import {
    CheckCircleSolid,
    CheckOutline,
    DownloadOutline,
    ShieldCheckOutline
  } from 'flowbite-svelte-icons';
  import { tick } from 'svelte';

  import { resolve } from '$app/paths';

  import FileDropzone from '#lib/components/FileDropzone.svelte';
  import ToolPageLayout from '#lib/components/ToolPageLayout.svelte';
  import { getToolById } from '#lib/data/tools.ts';
  import { downloadPdfBytes, readPdfPageCount } from '#lib/pdf/file.ts';
  import {
    formatPageSelection,
    parsePageRanges,
    parsePageSelection,
    type SplitMode,
    type SplitOutputFile,
    splitPdfFile
  } from '#lib/pdf/split.ts';
  import { formatFileSize } from '#lib/utils/format.ts';
  import { recordToolUsage } from '#lib/utils/recent-tools.ts';

  const tool = getToolById('split');
  const steps = ['Pilih file', 'Pilih halaman', 'Proses', 'Unduh'];

  let activeStep = $state(0);
  let files = $state<File[]>([]);

  // State file aktif (Step 1)
  let totalPages = $state(0);
  let inspecting = $state(false);
  let inspectError = $state<string | null>(null);

  // State mode & seleksi halaman
  let mode = $state<SplitMode>('extract');
  let selectedPages = $state<number[]>([]);
  let pageInput = $state('');
  let rangeInput = $state('');
  let inputError = $state<string | null>(null);

  // State proses (Step 2)
  let progressPercent = $state(0);
  let donePages = $state(0);
  let totalWorkPages = $state(0);
  let splitError = $state<string | null>(null);
  let abortController: AbortController | null = null;

  // State hasil (Step 3)
  let outputs = $state<SplitOutputFile[]>([]);
  let singleFileName = $state('split-pdfman.pdf');

  let replaceInput = $state<HTMLInputElement>();

  const activeFile = $derived(files[0] ?? null);
  const allSelected = $derived(totalPages > 0 && selectedPages.length === totalPages);

  const parsedRangeCount = $derived.by(() => {
    if (mode !== 'range' || totalPages === 0) return 0;
    return parsePageRanges(rangeInput, totalPages)?.length ?? 0;
  });

  const canSubmitSplit = $derived.by(() => {
    if (inspecting || !!inspectError || totalPages === 0) return false;
    if (mode === 'range') return parsedRangeCount > 0 && !inputError;
    return selectedPages.length > 0 && !inputError;
  });

  const splitButtonLabel = $derived.by(() => {
    if (inspecting) return 'Membaca halaman...';
    if (mode === 'range') {
      return parsedRangeCount > 0 ? `Split PDF (${parsedRangeCount} bagian)` : 'Split PDF';
    }
    return selectedPages.length > 0 ? `Split PDF (${selectedPages.length} halaman)` : 'Split PDF';
  });

  async function loadSelectedFile(file: File) {
    inspecting = true;
    inspectError = null;
    totalPages = 0;
    selectedPages = [];
    pageInput = '';
    rangeInput = '';
    inputError = null;

    try {
      const count = await readPdfPageCount(file);
      totalPages = count;

      // Default: pilih halaman 1 jika baru masuk, atau kosongkan agar user memilih
      selectedPages = [];
      const base = file.name.replace(/\.pdf$/i, '') || 'dokumen';
      singleFileName = `${base}-split.pdf`;
      if (count >= 2) {
        rangeInput = `1-${Math.ceil(count / 2)}, ${Math.ceil(count / 2) + 1}-${count}`;
      } else {
        rangeInput = '1';
      }
    } catch (err) {
      inspectError = err instanceof Error ? err.message : 'PDFman gagal membaca file ini.';
    } finally {
      inspecting = false;
    }
  }

  async function goToSelectStep() {
    if (!activeFile) return;
    activeStep = 1;
    await loadSelectedFile(activeFile);
  }

  function handleReplaceFile(fileList: FileList | null) {
    if (!fileList?.length) return;
    const nextFile = fileList[0];
    files = [nextFile];
    void loadSelectedFile(nextFile);
  }

  function togglePage(page: number) {
    if (mode === 'range') return;
    if (selectedPages.includes(page)) {
      selectedPages = selectedPages.filter((p) => p !== page);
    } else {
      selectedPages = [...selectedPages, page].sort((a, b) => a - b);
    }
    pageInput = formatPageSelection(selectedPages);
    inputError = null;
  }

  function toggleSelectAll() {
    if (allSelected) {
      selectedPages = [];
    } else {
      selectedPages = Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    pageInput = formatPageSelection(selectedPages);
    inputError = null;
  }

  function handlePageInputChange(value: string) {
    if (mode === 'range') {
      rangeInput = value;
      const parsed = parsePageRanges(value, totalPages);
      inputError = value.trim() && !parsed ? `Rentang tidak valid (1-${totalPages}).` : null;
      return;
    }

    pageInput = value;
    const parsed = parsePageSelection(value, totalPages);
    if (parsed === null) {
      inputError = `Masukkan nomor halaman antara 1-${totalPages}. Contoh: 1-3, 5`;
    } else {
      inputError = null;
      selectedPages = parsed;
    }
  }

  function switchMode(nextMode: SplitMode) {
    mode = nextMode;
    inputError = null;
    if (nextMode === 'per-page' && selectedPages.length === 0 && totalPages > 0) {
      selectedPages = Array.from({ length: totalPages }, (_, i) => i + 1);
      pageInput = formatPageSelection(selectedPages);
    }
  }

  async function startSplit() {
    if (!activeFile || !canSubmitSplit) return;

    activeStep = 2;
    progressPercent = 0;
    donePages = 0;
    totalWorkPages =
      mode === 'range'
        ? (parsePageRanges(rangeInput, totalPages)?.reduce((s, g) => s + g.length, 0) ?? 0)
        : selectedPages.length;
    splitError = null;
    abortController = new AbortController();

    try {
      outputs = await splitPdfFile(
        activeFile,
        {
          mode,
          selectedPages,
          rangeInput
        },
        (progress) => {
          donePages = progress.donePages;
          totalWorkPages = progress.totalPages;
          progressPercent =
            progress.totalPages > 0
              ? Math.round((progress.donePages / progress.totalPages) * 100)
              : 100;
        },
        abortController.signal
      );

      if (outputs.length === 1) {
        singleFileName = outputs[0].filename;
      }
      recordToolUsage('split');
      activeStep = 3;
      await tick();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        activeStep = 1;
        return;
      }
      splitError =
        err instanceof Error
          ? err.message
          : 'Aksi PDFman terhenti karena ada kendala saat memisahkan halaman.';
    } finally {
      abortController = null;
    }
  }

  function cancelSplit() {
    abortController?.abort();
  }

  function downloadSingleOutput(item: SplitOutputFile, customName?: string) {
    const clean = (customName ?? item.filename).trim() || item.filename;
    const finalName = clean.toLowerCase().endsWith('.pdf') ? clean : `${clean}.pdf`;
    downloadPdfBytes(item.bytes, finalName);
  }

  function downloadAllOutputs() {
    outputs.forEach((item, index) => {
      setTimeout(() => downloadSingleOutput(item), index * 150);
    });
  }

  function resetAll() {
    activeStep = 0;
    files = [];
    totalPages = 0;
    selectedPages = [];
    pageInput = '';
    rangeInput = '';
    inputError = null;
    inspectError = null;
    outputs = [];
    progressPercent = 0;
    donePages = 0;
    totalWorkPages = 0;
    splitError = null;
  }

  /*** MOCK DATA ***/

  // function createMockFile(name: string, sizeBytes: number): File {
  //   const file = new File(['%PDF-1.4 mock'], name, { type: 'application/pdf' });
  //   Object.defineProperty(file, 'size', { value: sizeBytes });
  //   return file;
  // }

  // function createMockOutputs(multi: boolean): SplitOutputFile[] {
  //   if (!multi) {
  //     return [
  //       {
  //         filename: 'proposal-split.pdf',
  //         bytes: new Uint8Array(420_000),
  //         pageCount: 4,
  //         label: 'Halaman 1-3, 5'
  //       }
  //     ];
  //   }

  //   return [
  //     {
  //       filename: 'proposal-bagian-1.pdf',
  //       bytes: new Uint8Array(310_000),
  //       pageCount: 3,
  //       label: 'Halaman 1-3'
  //     },
  //     {
  //       filename: 'proposal-bagian-2.pdf',
  //       bytes: new Uint8Array(280_000),
  //       pageCount: 3,
  //       label: 'Halaman 4-6'
  //     },
  //     {
  //       filename: 'proposal-bagian-3.pdf',
  //       bytes: new Uint8Array(510_000),
  //       pageCount: 6,
  //       label: 'Halaman 7-12'
  //     }
  //   ];
  // }

  // // Ganti ke null kalau mau test alur normal dari Step 0, atau isi 1 / 2 / 3
  // const DEV_FORCE_STEP: number | null = 0;

  // onMount(() => {
  //   if (!dev) return;
  //   const params = new URLSearchParams(window.location.search);
  //   const stepParam = params.get('step');
  //   const targetStep = stepParam !== null ? Number(stepParam) : DEV_FORCE_STEP;
  //   if (targetStep === null || Number.isNaN(targetStep)) return;

  //   const mockFile = createMockFile('proposal.pdf', 1_400_000);
  //   files = [mockFile];
  //   totalPages = 12;

  //   if (targetStep === 1) {
  //     inspecting = params.has('loading');
  //     mode = 'extract';
  //     selectedPages = inspecting ? [] : [1, 2, 3, 5];

  //     pageInput = inspecting ? '' : formatPageSelection(selectedPages);
  //     rangeInput = '1-6, 7-12';
  //     activeStep = 1;
  //   } else if (targetStep === 2) {
  //     progressPercent = 62;
  //     donePages = 5;
  //     totalWorkPages = 8;
  //     splitError = params.has('error')
  //       ? 'File dilindungi password dan belum bisa dipisahkan.'
  //       : null;
  //     activeStep = 2;
  //   } else if (targetStep === 3) {
  //     const isMulti = params.has('multi');
  //     outputs = createMockOutputs(isMulti);
  //     singleFileName = outputs[0].filename;
  //     activeStep = 3;
  //   }
  // });

  /*** MOCK DATA ***/
</script>

<svelte:head>
  <title>Split PDF - PDFman</title>
</svelte:head>

<ToolPageLayout
  title={tool.title}
  description={tool.desc}
  {steps}
  {activeStep}
  showPrivacyNote={activeStep === 0}
>
  {#if activeStep === 0}
    <FileDropzone bind:files multiple={false} buttonLabel="Pilih file PDF" />
  {:else if activeStep === 1 && activeFile}
    <div class="space-y-5">
      <!-- File bar -->
      <div class="flex items-center gap-2.5 rounded-[10px] bg-surface p-3">
        <span
          class="flex h-7 w-5.5 shrink-0 items-center justify-center rounded-md bg-rose-50
            text-[8px] font-bold text-rose-700"
        >
          PDF
        </span>
        <p class="min-w-0 flex-1 truncate text-sm font-semibold text-heading">
          {activeFile.name}
          {#if totalPages > 0}
            <span class="font-normal text-body">&middot; {totalPages} hal</span>
          {/if}
        </p>
        <button
          type="button"
          onclick={() => replaceInput?.click()}
          class="shrink-0 cursor-pointer rounded-lg px-3.5 py-2 text-sm font-medium text-brand-500
            transition-colors hover:bg-white"
        >
          Ganti
        </button>
        <input
          bind:this={replaceInput}
          type="file"
          accept="application/pdf,.pdf"
          class="hidden"
          onchange={(event) => {
            handleReplaceFile(event.currentTarget.files);
            event.currentTarget.value = '';
          }}
        />
      </div>

      {#if inspectError}
        <div class="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {inspectError}
        </div>
      {:else}
        <!-- Mode split card -->
        <div class="space-y-3.5 rounded-xl border border-border bg-white p-5">
          <p class="text-base font-semibold text-heading">Mode split</p>

          <div
            class="grid grid-cols-3 divide-x divide-border overflow-hidden rounded-lg border
              border-border bg-white"
          >
            <button
              type="button"
              onclick={() => switchMode('extract')}
              class={[
                'cursor-pointer py-2.5 text-sm font-medium transition-colors',
                mode === 'extract' && 'bg-brand-500 text-white',
                mode !== 'extract' && 'bg-white text-slate-600 hover:bg-surface hover:text-heading'
              ]}
            >
              Ekstrak
            </button>
            <button
              type="button"
              onclick={() => switchMode('range')}
              class={[
                'cursor-pointer py-2.5 text-sm font-medium transition-colors',
                mode === 'range' && 'bg-brand-500 text-white',
                mode !== 'range' && 'bg-white text-slate-600 hover:bg-surface hover:text-heading'
              ]}
            >
              Rentang
            </button>
            <button
              type="button"
              onclick={() => switchMode('per-page')}
              class={[
                'cursor-pointer py-2.5 text-sm font-medium transition-colors',
                mode === 'per-page' && 'bg-brand-500 text-white',
                mode !== 'per-page' && 'bg-white text-slate-600 hover:bg-surface hover:text-heading'
              ]}
            >
              Per halaman
            </button>
          </div>

          <div>
            <label for="split-page-input" class="block text-sm font-medium text-slate-600">
              {mode === 'range' ? 'Rentang halaman' : 'Halaman'}
            </label>
            <input
              id="split-page-input"
              type="text"
              value={mode === 'range' ? rangeInput : pageInput}
              placeholder={mode === 'range' ? 'Contoh: 1-3, 4-6' : 'Contoh: 1-3, 5'}
              oninput={(e) => handlePageInputChange(e.currentTarget.value)}
              class="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-3 text-base
                text-heading placeholder:text-muted focus:border-brand-500 focus:bg-white
                focus:outline-none"
            />
            {#if inputError}
              <p class="mt-1 text-xs text-red-600">{inputError}</p>
            {/if}
          </div>
        </div>

        <!-- Grid header (di luar card Mode split) -->
        <div class="flex items-center justify-between">
          <p class="text-base font-semibold text-heading">
            {#if inspecting}
              Memuat pratinjau halaman&hellip;
            {:else if mode === 'range'}
              {parsedRangeCount} bagian siap dipisah
            {:else}
              {selectedPages.length} halaman terpilih
            {/if}
          </p>
          {#if mode !== 'range' && totalPages > 0}
            <button
              type="button"
              onclick={toggleSelectAll}
              class="cursor-pointer rounded-lg border border-border-soft bg-white px-3.5 py-2
                text-sm font-medium text-heading transition-colors hover:bg-surface"
            >
              {allSelected ? 'Batal pilih' : 'Pilih semua'}
            </button>
          {/if}
        </div>

        <!-- Page grid (2 columns, di luar card Mode split) -->
        {#if inspecting}
          <div class="grid grid-cols-2 gap-3">
            {#each Array.from({ length: 4 }, (_, i) => i) as idx (idx)}
              <div class="flex animate-pulse flex-col gap-1.5">
                <div class="aspect-3/4 w-full rounded-md border border-border bg-surface"></div>
                <div class="mx-auto h-3.5 w-10 rounded bg-surface"></div>
              </div>
            {/each}
          </div>
        {:else}
          <div class="grid grid-cols-2 gap-3">
            {#each Array.from({ length: totalPages }, (_, i) => i + 1) as page (page)}
              {@const isSelected = selectedPages.includes(page)}
              <button
                type="button"
                disabled={mode === 'range'}
                onclick={() => togglePage(page)}
                class={[
                  'group flex flex-col gap-1.5 text-left',
                  mode === 'range' ? 'cursor-default opacity-80' : 'cursor-pointer'
                ]}
              >
                <div
                  class={[
                    `relative flex aspect-3/4 w-full flex-col justify-between rounded-md border
                    bg-white p-3.5 transition-colors`,
                    isSelected && mode !== 'range'
                      ? 'border-2 border-brand-500'
                      : 'border-border group-hover:border-border-soft'
                  ]}
                >
                  <div class="space-y-1.5">
                    <div class="h-2 w-3/4 rounded-sm bg-slate-300"></div>
                    <div class="h-1.5 w-full rounded-sm bg-slate-100"></div>
                    <div class="h-1.5 w-5/6 rounded-sm bg-slate-100"></div>
                    <div class="h-1.5 w-2/3 rounded-sm bg-slate-100"></div>
                  </div>
                  <div class="space-y-1.5">
                    <div class="h-1.5 w-full rounded-sm bg-slate-100"></div>
                    <div class="h-1.5 w-4/5 rounded-sm bg-slate-100"></div>
                  </div>

                  {#if mode !== 'range'}
                    <span
                      class={[
                        `absolute top-2.5 right-2.5 flex h-6.5 w-6.5 items-center justify-center
                        rounded-full border-2 transition-colors`,
                        isSelected
                          ? 'border-brand-500 bg-brand-500 text-white'
                          : 'border-border-soft bg-white'
                      ]}
                    >
                      {#if isSelected}
                        <CheckOutline width={14} height={14} />
                      {/if}
                    </span>
                  {/if}
                </div>

                <span
                  class={[
                    'w-full text-center text-xs transition-colors',
                    isSelected && mode !== 'range'
                      ? 'font-semibold text-brand-500'
                      : 'font-normal text-body'
                  ]}
                >
                  Hal. {page}
                </span>
              </button>
            {/each}
          </div>
        {/if}
      {/if}
    </div>
  {:else if activeStep === 2}
    <div
      class="flex min-h-90 flex-col items-center justify-center gap-4 rounded-2xl border
        border-border bg-surface p-5 text-center"
    >
      {#if splitError}
        <p class="font-display text-xl font-bold text-red-600">Misi gagal dijalankan</p>
        <p class="text-sm text-body">{splitError}</p>
        <button
          type="button"
          onclick={() => (activeStep = 1)}
          class="cursor-pointer rounded-lg border border-border-soft bg-white px-4 py-2 text-sm
            font-medium text-heading transition-colors hover:bg-slate-50"
        >
          &larr; Kembali ke pilihan halaman
        </button>
      {:else}
        <span
          class="h-12 w-12 animate-spin rounded-full border-[5px] border-brand-500
            border-t-transparent"
          aria-hidden="true"
        ></span>
        <p class="font-display text-xl font-bold text-heading">PDFman sedang beraksi&hellip;</p>

        <div class="h-2.5 w-full overflow-hidden rounded bg-[#e0e7ff]">
          <div
            class="h-full rounded bg-brand-500 transition-[width] duration-200"
            style="width: {progressPercent}%;"
          ></div>
        </div>

        <p class="text-sm font-medium text-slate-600">
          {progressPercent}% &middot; Halaman {donePages} dari {totalWorkPages}
        </p>
        <p class="text-xs text-body">PDFman bekerja di perangkatmu.</p>

        <button
          type="button"
          onclick={cancelSplit}
          class="cursor-pointer rounded-lg border border-border-soft bg-white px-3.5 py-2 text-sm
            font-medium text-heading transition-colors hover:bg-slate-50"
        >
          Batal
        </button>
      {/if}
    </div>
  {:else if activeStep === 3 && outputs.length > 0}
    <div class="space-y-5">
      <div
        class="flex items-center gap-2.5 rounded-[10px] border border-emerald-200 bg-emerald-50
          p-3.5"
      >
        <CheckCircleSolid width={20} height={20} class="shrink-0 text-emerald-600" />
        <p class="text-sm font-semibold text-emerald-900">
          Misi selesai! {outputs.length} file PDF berhasil dipisahkan.
        </p>
      </div>

      {#if outputs.length === 1}
        <div class="space-y-3.5 rounded-xl border border-border bg-white p-5 text-sm">
          <div class="flex flex-col gap-1.5">
            <label for="split-output-filename" class="text-sm font-medium text-slate-600">
              Nama file
            </label>
            <input
              id="split-output-filename"
              type="text"
              bind:value={singleFileName}
              class="w-full rounded-lg border border-border bg-surface px-3 py-3 text-base
                text-heading focus:border-brand-500 focus:outline-none"
            />
          </div>
          <div class="flex items-center justify-between">
            <span class="text-body">Halaman</span>
            <span class="font-semibold text-heading">
              {outputs[0].pageCount}
            </span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-body">Ukuran</span>
            <span class="font-semibold text-heading">
              {formatFileSize(outputs[0].bytes.byteLength)}
            </span>
          </div>
        </div>
      {:else}
        <ul class="space-y-2.5">
          {#each outputs as item (item.filename)}
            <li class="flex items-center gap-3 rounded-[10px] border border-border bg-white p-3">
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold text-heading">
                  {item.filename}
                </p>
                <p class="mt-0.5 text-xs text-body">
                  {item.label} &middot; {formatFileSize(item.bytes.byteLength)}
                </p>
              </div>
              <button
                type="button"
                onclick={() => downloadSingleOutput(item)}
                class="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border
                  border-border-soft bg-white px-3.5 py-2 text-sm font-medium text-heading
                  transition-colors hover:bg-surface"
              >
                <DownloadOutline width={14} height={14} />
                Unduh
              </button>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  {/if}

  {#snippet actions()}
    {#if activeStep === 0 && files.length > 0}
      <button
        type="button"
        onclick={goToSelectStep}
        class="w-full cursor-pointer rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium
          text-white transition-colors hover:bg-brand-600"
      >
        Lanjut: pilih halaman &rarr;
      </button>
    {:else if activeStep === 1}
      <div
        class="sticky bottom-0 -mx-5 flex flex-col gap-2.5 border-t border-border bg-white px-5 pt-3
          pb-5"
      >
        <button
          type="button"
          disabled={!canSubmitSplit}
          onclick={startSplit}
          class="w-full cursor-pointer rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium
            text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed
            disabled:bg-[#f1f5f9] disabled:text-muted"
        >
          {splitButtonLabel}
        </button>
        <p class="flex items-center justify-center gap-2 text-xs text-body">
          <ShieldCheckOutline width={14} height={14} class="shrink-0 text-[#047857]" />
          <span>PDFman bekerja di perangkatmu. Tak ada yang diupload.</span>
        </p>
      </div>
    {:else if activeStep === 3}
      <div
        class="sticky bottom-0 -mx-5 flex flex-col gap-2.5 border-t border-border bg-white px-5 pt-3
          pb-5"
      >
        <button
          type="button"
          onclick={() =>
            outputs.length === 1
              ? downloadSingleOutput(outputs[0], singleFileName)
              : downloadAllOutputs()}
          class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg
            bg-brand-500 px-5 py-3 text-sm font-medium text-white transition-colors
            hover:bg-brand-600"
        >
          <DownloadOutline width={18} height={18} />
          {outputs.length === 1 ? 'Unduh PDF' : `Unduh semua (${outputs.length} file)`}
        </button>
        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onclick={resetAll}
            class="cursor-pointer rounded-lg border border-border-soft bg-white px-3.5 py-2 text-sm
              font-medium text-heading transition-colors hover:bg-surface"
          >
            Ulangi misi
          </button>
          <!-- eslint-disable svelte/no-navigation-without-resolve -->
          <a
            href={`${resolve('/')}#tools`}
            class="flex items-center justify-center rounded-lg border border-border-soft bg-white
              px-3.5 py-2 text-sm font-medium text-heading transition-colors hover:bg-surface"
          >
            Misi lain
          </a>
          <!-- eslint-enable svelte/no-navigation-without-resolve -->
        </div>
      </div>
    {/if}
  {/snippet}
</ToolPageLayout>
