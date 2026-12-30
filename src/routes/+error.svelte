<script lang="ts">
  import { resolve } from '$app/paths';

  import AppFooter from '#lib/components/AppFooter.svelte';
  import AppHeader from '#lib/components/AppHeader.svelte';
  import type { ErrorProps } from './$types';

  let { error }: ErrorProps = $props();

  const isNotFound = $derived(error.status === 404);
  const copy = $derived(
    isNotFound
      ? {
          code: '404',
          title: 'PDFman tersesat',
          desc: 'Halaman yang kamu cari tidak ada di peta. Mungkin sudah dipindahkan.'
        }
      : {
          code: String(error.status),
          title: 'PDFman sedang bermasalah',
          desc: 'Halaman ini belum bisa ditampilkan. Coba lagi sebentar.'
        }
  );
</script>

<svelte:head>
  <title>{copy.code} - PDFman</title>
</svelte:head>

<AppHeader />

<main class="mx-auto w-full max-w-md">
  <section class="flex flex-col items-center gap-3.5 px-5 pt-30 pb-35 text-center">
    <p class="font-display text-[88px] leading-27.75 font-extrabold text-indigo-200">
      {copy.code}
    </p>
    <h1 class="font-display text-2xl leading-8 font-bold text-heading">
      {copy.title}
    </h1>
    <p class="text-base leading-6 text-body">
      {copy.desc}
    </p>

    <div class="flex w-full flex-col gap-3.5">
      <a
        href={resolve('/')}
        class="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 py-3
          text-sm font-medium text-white transition-colors hover:bg-brand-600"
      >
        Kembali ke markas
      </a>
      <a
        // eslint-disable-next-line svelte/no-navigation-without-resolve
        href={`${resolve('/')}#tools`}
        class="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300
          bg-white px-5 py-3 text-sm font-medium text-heading transition-colors hover:bg-surface"
      >
        Lihat semua kekuatan
      </a>
    </div>
  </section>
</main>

<AppFooter />
