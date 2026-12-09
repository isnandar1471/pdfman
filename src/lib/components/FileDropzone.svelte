<script lang="ts">
  import { formatFileSize } from '#lib/pdf/merge.ts';
  import { FileCirclePlusOutline, TrashBinOutline } from 'flowbite-svelte-icons';

  interface Props {
    title?: string;
    hint?: string;
    buttonLabel?: string;
    accept?: string;
    multiple?: boolean;
    files?: File[];
    onFiles?: (files: File[]) => void;
  }

  let {
    title = 'Serahkan PDF-mu ke PDFman',
    hint = 'Ketuk untuk memilih dari perangkatmu',
    buttonLabel = 'Pilih file PDF',
    accept = 'application/pdf,.pdf',
    multiple = true,
    files = $bindable([]),
    onFiles
  }: Props = $props();

  let dragging = $state(false);
  let input: HTMLInputElement;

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
    border-2 border-dashed p-5 text-center transition-colors`,
    dragging && 'border-brand-500 bg-brand-100',
    !dragging && 'border-[#a5b4fc] bg-[#eef2ff] hover:border-brand-500 hover:bg-brand-100'
  ]}
  onclick={() => input.click()}
  onkeydown={(event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      input.click();
    }
  }}
  ondragover={(event) => {
    event.preventDefault();
    dragging = true;
  }}
  ondragleave={() => (dragging = false)}
  ondrop={handleDrop}
>
  <div class="flex h-13 w-13 items-center justify-center rounded-full bg-[#e0e7ff]">
    <FileCirclePlusOutline size="lg" class="text-brand-500" />
  </div>

  <p class="font-display text-lg font-semibold text-heading">{title}</p>
  <p class="text-sm text-body">{hint}</p>

  <span class="mt-1 rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white">
    {buttonLabel}
  </span>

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
          <span class="min-w-0 flex-1 truncate text-heading">{file.name}</span>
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
