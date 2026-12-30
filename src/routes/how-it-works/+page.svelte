<script>
  import { ShieldCheckOutline } from 'flowbite-svelte-icons';

  import { resolve } from '$app/paths';

  import AppFooter from '#lib/components/AppFooter.svelte';
  import AppHeader from '#lib/components/AppHeader.svelte';
  import FaqAccordion from '#lib/components/FaqAccordion.svelte';
  import { comparisons, faqs, securityPoints, steps } from '#lib/data/how-it-works.ts';
</script>

<svelte:head>
  <title>Cara Kerja - PDFman</title>
</svelte:head>

<AppHeader />

<main class="mx-auto w-full max-w-md">
  <!-- Hero -->
  <section class="flex flex-col items-center gap-3.5 bg-surface px-5 pt-12 pb-10 text-center">
    <span
      class="inline-flex items-center gap-1.5 rounded-full border border-[#a5b4fc] bg-[#eef2ff] px-3
        py-1.5 text-xs font-medium text-brand-500"
    >
      <ShieldCheckOutline width={12} height={12} />
      Privasi
    </span>

    <h1 class="font-display text-[30px] leading-9 font-bold text-heading">
      Rahasia kekuatan PDFman
    </h1>
    <p class="text-base leading-6 text-body">
      File-mu tak pernah meninggalkan perangkatmu. Tanpa server, tanpa jejak.
    </p>
  </section>

  <!-- Alur 3 langkah -->
  <section class="flex flex-col gap-4 px-5 py-10">
    <h2 class="font-display text-2xl leading-8 font-bold text-heading">Begini PDFman beraksi</h2>

    {#each steps as step, i (step.title)}
      <div class="flex items-start gap-3.5 rounded-xl border border-border p-4">
        <span
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm
            font-semibold text-white"
        >
          {i + 1}
        </span>
        <div class="flex flex-col gap-1">
          <h3 class="text-base leading-6 font-semibold text-heading">
            {step.title}
          </h3>
          <p class="text-sm leading-5 text-body">{step.desc}</p>
        </div>
      </div>
    {/each}
  </section>

  <!-- Perbandingan -->
  <section class="flex flex-col gap-3.5 bg-surface px-5 py-10">
    <h2 class="font-display text-2xl leading-8 font-bold text-heading">
      PDFman vs tool PDF online biasa
    </h2>

    {#each comparisons as row (row.title)}
      <div class="flex flex-col gap-2 rounded-xl border border-border bg-white p-4">
        <h3 class="text-sm font-semibold text-heading">
          {row.title}
        </h3>
        <div class="flex items-center justify-between gap-3 text-sm">
          <span class="text-body">Tool biasa</span>
          <span class="font-semibold text-heading">
            {row.usual}
          </span>
        </div>
        <div class="flex items-center justify-between gap-3 text-sm">
          <span class="text-body">PDFman</span>
          <span class="font-semibold text-brand-500">{row.pdfman}</span>
        </div>
      </div>
    {/each}
  </section>

  <!-- Poin keamanan -->
  <section class="flex flex-col gap-4 px-5 py-10">
    <h2 class="font-display text-2xl leading-8 font-bold text-heading">Sumpah pahlawan PDFman</h2>

    <div class="grid grid-cols-2 gap-3">
      {#each securityPoints as point (point.title)}
        <div class="flex flex-col gap-2.5 rounded-xl border border-border p-4">
          <span
            class="flex h-8 w-8 items-center justify-center rounded-lg bg-icon-bg text-brand-500"
          >
            <point.icon size="md" />
          </span>
          <span class="text-sm font-semibold text-heading">{point.title}</span>
        </div>
      {/each}
    </div>
  </section>

  <!-- FAQ -->
  <section class="flex flex-col gap-3.5 bg-surface px-5 py-10">
    <h2 class="font-display text-2xl leading-8 font-bold text-heading">Pertanyaan umum</h2>
    <FaqAccordion items={faqs} />
  </section>

  <!-- CTA -->
  <section class="flex flex-col gap-4 px-5 py-10">
    <h2
      class="flex w-full items-center justify-center font-display text-2xl leading-8 font-bold
        text-heading"
    >
      Siap memanggil PDFman?
    </h2>
    <a
      href={resolve('/')}
      class="flex w-full items-center justify-center rounded-lg bg-brand-500 px-5 py-3 text-sm
        font-medium text-white transition-colors hover:bg-brand-600"
    >
      Panggil PDFman
    </a>
  </section>
</main>

<AppFooter />
