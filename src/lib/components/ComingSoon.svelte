<script lang="ts">
  import { Badge } from 'flowbite-svelte';

  import { resolve } from '$app/paths';

  import type { IconComponent } from '#lib/data/tools.ts';
  import AppFooter from './AppFooter.svelte';
  import AppHeader from './AppHeader.svelte';

  interface Props {
    title: string;
    desc?: string;
    icon?: IconComponent;
  }
  let { title, desc, icon: Icon }: Props = $props();
</script>

<svelte:head>
  <title>{title} - PDFman</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<AppHeader />

<main class="mx-auto w-full max-w-md">
  <section class="flex flex-col items-center gap-3.5 px-5 py-20 text-center">
    {#if Icon}
      <div class="flex size-16 items-center justify-center rounded-2xl bg-icon-bg">
        <Icon size="xl" class="text-brand-500" />
      </div>
    {/if}

    <Badge color="amber" rounded class="px-2 text-[10px] font-semibold text-amber-700">
      Segera
    </Badge>

    <h1 class="font-display text-2xl/8 font-bold text-heading">{title}</h1>

    {#if desc}
      <p class="text-base/6 text-body">{desc}</p>
    {/if}

    <p class="text-sm text-body">Halaman ini masih dalam pengembangan dan belum tersedia.</p>

    <div class="mt-4 flex w-full flex-col gap-3.5">
      <a
        // eslint-disable-next-line svelte/no-navigation-without-resolve
        href={`${resolve('/')}#tools`}
        class="flex w-full items-center justify-center rounded-lg bg-brand-500 px-5 py-3 text-sm
          font-medium text-white transition-colors hover:bg-brand-600"
      >
        Lihat semua kekuatan
      </a>
      <a
        href={resolve('/')}
        class="flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white
          px-5 py-3 text-sm font-medium text-heading transition-colors hover:bg-surface"
      >
        Kembali ke markas
      </a>
    </div>
  </section>
</main>

<AppFooter />
