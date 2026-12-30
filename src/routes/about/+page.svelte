<script>
  import { CodeOutline } from 'flowbite-svelte-icons';

  import AppFooter from '#lib/components/AppFooter.svelte';
  import AppHeader from '#lib/components/AppHeader.svelte';
  import TechBadge from '#lib/components/TechBadge.svelte';
  import { creator, sourceUrl, stack } from '#lib/data/about.ts';
</script>

<svelte:head>
  <title>Tentang - PDFman</title>
</svelte:head>

<AppHeader />

<main class="mx-auto w-full max-w-md">
  <!-- Hero -->
  <section class="flex flex-col items-center gap-3.5 bg-surface px-5 pt-12 pb-10 text-center">
    <h1 class="font-display text-[30px] leading-9 font-bold text-heading">
      Kisah asal-usul PDFman
    </h1>
    <p class="text-base leading-6 text-body">
      Proyek portfolio: alat olah PDF yang cepat dan menghormati privasi.
    </p>
  </section>

  <!-- Latar belakang -->
  <section class="flex flex-col gap-3 px-5 py-10">
    <h2 class="font-display text-2xl leading-8 font-bold text-heading">Awal mula</h2>
    <p class="text-base leading-6 text-[#475569]">
      Banyak orang mengupload dokumen penting ke situs PDF online tanpa tahu ke mana file itu pergi.
    </p>
    <p class="text-base leading-6 text-[#475569]">
      PDFman membuktikan pekerjaan PDF sehari-hari bisa dilakukan sepenuhnya di browser.
    </p>
  </section>

  <!-- Tech stack -->
  <section class="flex flex-col gap-3.5 bg-surface px-5 py-10">
    <h2 class="font-display text-2xl leading-8 font-bold text-heading">Perlengkapan tempur</h2>
    <div class="flex flex-wrap gap-2">
      {#each stack as item (item)}
        <TechBadge label={item} />
      {/each}
    </div>
  </section>

  <!-- Tentang Pembuat -->
  <section class="flex flex-col gap-3.5 px-5 py-10">
    <h2 class="font-display text-2xl leading-8 font-bold text-heading">Di balik topeng</h2>
    <div class="flex flex-col items-center gap-3 rounded-2xl border border-border p-6 text-center">
      <div
        class="flex h-28 w-28 items-center justify-center rounded-full bg-brand-500 text-4xl
          font-extrabold text-white"
      >
        {creator.initials}
      </div>

      <h3 class="font-display text-2xl leading-8 font-bold text-heading">
        {creator.name}
      </h3>
      <p class="text-sm font-medium text-body">{creator.role}</p>
      <p class="text-sm leading-5 text-body">{creator.bio}</p>

      <div class="mt-1 grid w-full grid-cols-2 gap-2">
        {#each creator.links as link (link.label)}
          <a
            href={link.href}
            rel="external"
            class="rounded-lg border border-border px-3 py-2.5 text-sm font-medium text-heading
              transition-colors hover:bg-surface"
          >
            {link.label}
          </a>
        {/each}
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="flex flex-col items-center gap-4 bg-surface px-5 py-10 text-center">
    <h2 class="font-display text-2xl leading-8 font-bold text-heading">Intip markas rahasianya</h2>
    <a
      href={sourceUrl}
      rel="external"
      class="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 py-3 text-sm
        font-medium text-white transition-colors"
    >
      <CodeOutline width={16} height={16} />
      Lihat source code di GitHub
    </a>
  </section>
</main>

<AppFooter />
