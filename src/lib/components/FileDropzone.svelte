<script lang="ts">
  import { FileCirclePlusOutline, TrashBinOutline, UploadOutline } from 'flowbite-svelte-icons';

  import { formatFileSize } from '#lib/utils/format.ts';

  interface Props {
    title?: string;
    hint?: string;
    buttonLabel?: string;
    accept?: string;
    multiple?: boolean;
    files?: File[];
    hintPlacement?: 'above' | 'below';
    showDivider?: boolean;
    icon?: 'file-plus' | 'upload';
    dropTitle?: string;
    onFiles?: (files: File[]) => void;
  }

  let {
    title = 'Serahkan PDF-mu ke PDFman',
    hint = 'Ketuk untuk memilih dari perangkatmu',
    buttonLabel = 'Pilih file PDF',
    accept = 'application/pdf,.pdf',
    multiple = true,
    files = $bindable([]),
    hintPlacement = 'above',
    showDivider = false,
    icon = 'file-plus',
    dropTitle,
    onFiles
  }: Props = $props();

  let dragging = $state(false);
  let input: HTMLInputElement;
  let dragCount = $state(0);

  const showDropState = $derived(dragging && !!dropTitle);

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    dragging = true;
    const items = event.dataTransfer?.items;
    dragCount = items ? Array.from(items).filter((item) => item.kind === 'file').length : 0;
  }

  function handleDragLeave(event: DragEvent) {
    // dragleave juga terpicu saat kursor pindah ke elemen anak; abaikan kasus itu
    const related = event.relatedTarget as Node | null;
    if (related && (event.currentTarget as HTMLElement).contains(related)) return;
    dragging = false;
  }

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const picked = Array.from(list);
    files = multiple ? [...files, ...picked] : picked.slice(0, 1);
    onFiles?.(files);
  }

  function removeAt(event: MouseEvent, index: number) {
    event.stopPropagation();
    files = files.filter((_, i) => i !== index);
    onFiles?.(files);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    dragging = false;
    addFiles(event.dataTransfer?.files ?? null);
  }
</script>

<div
  role="button"
  tabindex="0"
  aria-label={title}
  class={[
    `flex min-h-75 w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl
    border-2 p-5 text-center transition-colors`,
    showDropState ? 'border-solid border-brand-500 bg-primary-100' : 'border-dashed',
    dragging && !showDropState && 'border-brand-500 bg-brand-100',
    !dragging && 'border-primary-300 bg-primary-50 hover:border-brand-500 hover:bg-brand-100'
  ]}
  onclick={() => input.click()}
  onkeydown={(event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      input.click();
    }
  }}
  ondragover={handleDragOver}
  ondragleave={handleDragLeave}
  ondrop={handleDrop}
>
  <div
    class={[
      'flex size-13 items-center justify-center rounded-full',
      showDropState ? 'bg-primary-200' : 'bg-primary-100'
    ]}
  >
    {#if icon === 'upload'}
      <UploadOutline size="lg" class="text-brand-500" />
    {:else}
      <FileCirclePlusOutline size="lg" class="text-brand-500" />
    {/if}
  </div>

  {#if showDropState}
    <p class="font-display text-lg font-semibold text-heading">{dropTitle}</p>
    {#if dragCount > 0}
      <p class="text-sm text-body">{dragCount} file PDF siap ditambahkan</p>
    {/if}
  {:else}
    <p class="font-display text-lg font-semibold text-heading">{title}</p>

    {#if hintPlacement === 'above'}
      <p class="text-sm text-body">{hint}</p>
    {/if}

    {#if showDivider}
      <p class="text-sm text-body">atau</p>
    {/if}

    <span class="mt-1 rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white">
      {buttonLabel}
    </span>

    {#if hintPlacement === 'below'}
      <p class="mt-1 text-sm text-body">{hint}</p>
    {/if}
  {/if}

  <input
    bind:this={input}
    type="file"
    {accept}
    {multiple}
    class="hidden"
    onchange={(event) => {
      addFiles(event.currentTarget.files);
      event.currentTarget.value = '';
    }}
  />

  {#if files.length}
    <ul class="mt-4 w-full space-y-2 text-left">
      {#each files as file, i (i)}
        <li class="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs">
          <FileCirclePlusOutline width={16} height={16} class="shrink-0 text-brand-500" />
          <span class="min-w-0 flex-1 truncate text-heading" title={file.name}>{file.name}</span>
          <span class="shrink-0 text-muted">{formatFileSize(file.size)}</span>
          <button
            type="button"
            class="cursor-pointer"
            aria-label="Hapus {file.name}"
            onclick={(event) => removeAt(event, i)}
          >
            <TrashBinOutline width={16} height={16} class="text-body hover:text-red-600" />
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>
