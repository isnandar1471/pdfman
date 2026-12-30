<script lang="ts">
  import { Badge, Button, Card, Heading, P } from 'flowbite-svelte';
  import {
    BanOutline,
    ChevronRightOutline,
    LinkBreakOutline,
    ShieldCheckOutline,
    UserRemoveOutline
  } from 'flowbite-svelte-icons';

  import { resolve } from '$app/paths';

  import AppFooter from '#lib/components/AppFooter.svelte';
  import AppHeader from '#lib/components/AppHeader.svelte';
  import Logo from '#lib/components/Logo.svelte';
  import RecentToolsSection from '#lib/components/RecentToolsSection.svelte';
  import { tools } from '#lib/data/tools.ts';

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
  <Badge
    color="emerald"
    border
    rounded
    class="gap-1.5 border-[#a7f3d0] bg-[#ecfdf5] px-3 py-1.5 text-[#047857]"
  >
    <ShieldCheckOutline width={14} height={14} />
    Diproses lokal di perangkatmu
  </Badge>

  <!-- Headline -->
  <Heading tag="h1" class="font-display text-[36px] leading-10.5 tracking-tight text-heading">
    Pahlawan untuk setiap
    <!-- "PDF-mu" berwarna brand -->
    <span class="text-brand-500">PDF-mu</span>
  </Heading>

  <!-- Subtitle -->
  <P align="center" class="leading-6 text-body">
    Gratis, tanpa akun, dan file-mu tak pernah meninggalkan perangkatmu.
  </P>
</section>

<RecentToolsSection />

<!-- Tools -->
<section id="tools" class="flex flex-col gap-3 px-5 py-10">
  <Heading tag="h2" class="font-display text-2xl text-heading">Pilih kekuatanmu</Heading>

  {#each tools as tool (tool.id)}
    <Card
      href={resolve(tool.href)}
      size="xl"
      class="flex-row items-center gap-3.5 rounded-xl border-border p-4
        shadow-[0_2px_6px_rgba(15,23,42,0.05)] transition-shadow hover:bg-white hover:shadow-md"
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
            <Badge color="amber" rounded class="px-2 text-[10px] font-semibold text-amber-700">
              Segera
            </Badge>
          {/if}
        </div>
        <span class="text-sm text-body">{tool.desc}</span>
      </div>

      <!-- Chevron -->
      <ChevronRightOutline width={18} height={18} class="text-muted" />
    </Card>
  {/each}
</section>

<!-- Kode etik -->
<section class="flex flex-col gap-6 bg-surface px-5 py-10">
  <Heading tag="h2" class="font-display text-2xl text-heading">Kode etik PDFman</Heading>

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
  <Button
    href={resolve('/about')}
    color="light"
    class="w-full border-border-soft py-3 text-heading transition-colors hover:bg-gray-50"
  >
    Ungkap rahasia kekuatannya →
  </Button>
</section>

<AppFooter />
