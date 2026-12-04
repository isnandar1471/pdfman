<script lang="ts">
  import {
    BanOutline,
    UserRemoveOutline,
    LinkBreakOutline,
    ShieldCheckOutline,
    ChevronRightOutline
  } from 'flowbite-svelte-icons';
  import { resolve } from '$app/paths';
  import Logo from '#lib/components/Logo.svelte';
  import AppHeader from '#lib/components/AppHeader.svelte';
  import AppFooter from '#lib/components/AppFooter.svelte';
  import { tools } from '#lib/data/tools.ts';
  import RecentToolsSection from '#lib/components/RecentToolsSection.svelte';

  const ethics = [
    {
      title: 'Tanpa upload',
      desc: 'File diproses langsung di browser.',
      icon: BanOutline
    },
    {
      title: 'Tanpa akun',
      desc: 'Langsung pakai tanpa login.',
      icon: UserRemoveOutline
    },
    {
      title: 'Bisa offline',
      desc: 'Tetap jalan tanpa internet.',
      icon: LinkBreakOutline
    }
  ];
</script>

<svelte:head>
  <title>PDFman - Pahlawan untuk setiap PDF-mu</title>
</svelte:head>

<AppHeader />

<!-- Hero -->
<section class="flex flex-col items-center gap-4 bg-surface px-5 pt-12 pb-10 text-center">
  <!-- Emblem besar -->
  <Logo size={56} label="PDFman" />

  <!-- Badge -->
  <div
    class="flex items-center gap-1.5 rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-3 py-1.5"
  >
    <ShieldCheckOutline width={14} height={14} class="text-[#047857]" />
    <span class="text-xs font-medium text-[#047857]">Diproses lokal di perangkatmu</span>
  </div>

  <!-- Headline -->
  <h1
    class="text-[36px] leading-10.5 font-extrabold tracking-tight text-heading"
    style="font-family: 'Plus Jakarta Sans', sans-serif;"
  >
    Pahlawan untuk setiap
    <!-- "PDF-mu" berwarna brand -->
    <span class="text-brand-500">PDF-mu</span>
  </h1>

  <!-- Subtitle -->
  <p class="text-base leading-6 text-body">
    Gratis, tanpa akun, dan file-mu tak pernah meninggalkan perangkatmu.
  </p>
</section>

<RecentToolsSection />

<!-- Tools -->
<section id="tools" class="flex flex-col gap-3 px-5 py-10">
  <h2
    class="mb-0 text-2xl font-bold text-heading"
    style="font-family: 'Plus Jakarta Sans', sans-serif;"
  >
    Pilih kekuatanmu
  </h2>

  {#each tools as tool (tool.id)}
    <a
      href={resolve(tool.href)}
      class="flex items-center gap-3.5 rounded-xl border border-border bg-white px-4 py-4
        shadow-[0_2px_6px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-md"
    >
      <!-- Icon badge -->
      <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-icon-bg">
        <tool.icon size="md" class="text-brand-500" />
      </div>

      <!-- Text -->
      <div class="flex flex-1 flex-col gap-1">
        <div class="flex items-center gap-2">
          <span class="text-sm font-semibold text-heading">{tool.title}</span>
          {#if tool.soon}
            <span
              class="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700"
            >
              Segera
            </span>
          {/if}
        </div>
        <span class="text-sm text-body">{tool.desc}</span>
      </div>

      <!-- Chevron -->
      <ChevronRightOutline width={18} height={18} class="text-muted" />
    </a>
  {/each}
</section>

<!-- Kode etik -->
<section class="flex flex-col gap-6 bg-surface px-5 py-10">
  <h2 class="text-2xl font-bold text-heading" style="font-family: 'Plus Jakarta Sans', sans-serif;">
    Kode etik PDFman
  </h2>

  <div class="flex flex-col gap-6">
    {#each ethics as point (point.title)}
      <div class="flex items-center gap-3.5">
        <!-- Icon bedge bulat -->
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-icon-bg">
          <point.icon size="md" class="text-brand-500" />
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="text-sm font-semibold text-heading">{point.title}</span>
          <span class="text-sm text-body">{point.desc}</span>
        </div>
      </div>
    {/each}
  </div>

  <!-- Button secondary -->
  <a
    href={resolve('/about')}
    class="flex w-full items-center justify-center rounded-lg border border-border-soft bg-white
      px-5 py-3 text-sm font-medium text-heading transition-colors hover:bg-gray-50"
  >
    Ungkap rahasia kekuatannya →
  </a>
</section>

<AppFooter />
