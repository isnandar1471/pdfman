<script lang="ts">
  import { Navbar, NavBrand, ToolbarButton } from 'flowbite-svelte';
  import {
    BarsOutline,
    ChevronDownOutline,
    CloseOutline,
    MoonOutline
  } from 'flowbite-svelte-icons';
  import Logo from './Logo.svelte';
  import { tools } from '#lib/data/tools.ts';
  import { fade, fly } from 'svelte/transition';
  import { resolve } from '$app/paths';

  let drawerOpen = $state(false);
  let toolsExpanded = $state(true);
</script>

{#if drawerOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="fixed inset-0 z-40 bg-black/30"
    transition:fade={{ duration: 200 }}
    onclick={() => (drawerOpen = false)}
  ></div>

  <div
    class="fixed top-0 right-0 z-50 flex h-full w-72 flex-col bg-white shadow-xl"
    transition:fly={{ x: 300, duration: 250, opacity: 1 }}
  >
    <div class="flex items-center justify-between border-b border-border px-5 py-3">
      <a
        href={resolve('/')}
        class="flex items-center gap-2 transition-opacity hover:opacity-80"
        onclick={() => (drawerOpen = false)}
      >
        <Logo size={20} />
        <span class="font-display text-sm font-semibold text-heading">PDFman</span>
      </a>
      <button
        class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full
          hover:bg-gray-100"
        aria-label="Tutup menu"
        onclick={() => (drawerOpen = false)}
      >
        <CloseOutline width={18} height={18} class="text-heading" />
      </button>
    </div>

    <nav class="flex flex-1 flex-col overflow-y-auto px-4 py-2">
      <button
        class="flex w-full cursor-pointer items-center justify-between px-2 py-3 text-sm
          font-semibold text-heading"
        onclick={() => (toolsExpanded = !toolsExpanded)}
      >
        Kekuatan
        <ChevronDownOutline
          class="text-body transition-transform duration-200"
          style="transform: rotate({toolsExpanded ? 180 : 0}deg);"
        />
      </button>

      {#if toolsExpanded}
        <div class="mb-1 flex flex-col">
          {#each tools as tool (tool.id)}
            <a
              href={resolve(tool.href)}
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-body
                hover:bg-surface hover:text-heading"
              onclick={() => (drawerOpen = false)}
            >
              <tool.icon size="md" class="text-brand-500" />
              {tool.title}
              {#if tool.soon}
                <span
                  class="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold
                    text-amber-700"
                >
                  Segera
                </span>
              {/if}
            </a>
          {/each}
        </div>
      {/if}

      <a
        href={resolve('/how-it-works')}
        class="flex items-center px-2 py-3 text-sm font-semibold text-heading hover:text-brand-500"
        onclick={() => (drawerOpen = false)}
      >
        Cara Kerja
      </a>
      <a
        href={resolve('/about')}
        class="flex items-center px-2 py-3 text-sm font-semibold text-heading hover:text-brand-500"
        onclick={() => (drawerOpen = false)}
      >
        Tentang
      </a>

      <div class="my-2 border-t border-border"></div>

      <div class="flex items-center justify-between px-2 py-3">
        <span class="text-sm font-semibold text-heading">Mode gelap</span>
        <button
          class="relative h-6 w-11 cursor-pointer rounded-full bg-gray-200 transition-colors"
          role="switch"
          aria-checked="false"
          aria-label="Ubah mode gelap"
        >
          <span
            class="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow
              transition-transform"
          ></span>
        </button>
      </div>
    </nav>
  </div>
{/if}

<header>
  <Navbar fluid class="border-b border-border bg-white px-5 py-3 sm:px-5">
    <NavBrand href={resolve('/')} class="gap-2 transition-opacity hover:opacity-80">
      <Logo size={30} />
      <span class="font-display text-[17px] font-bold text-heading">PDFman</span>
    </NavBrand>

    <div class="flex items-center gap-3">
      <ToolbarButton
        name="Ubah mode gelap"
        class="-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border
          border-border p-0"
      >
        <MoonOutline width={18} height={18} class="text-heading" />
      </ToolbarButton>
      <ToolbarButton
        name="Buka menu"
        class="m-0 flex h-8 w-8 cursor-pointer items-center justify-center p-0"
        onclick={() => (drawerOpen = true)}
      >
        <BarsOutline width={24} height={24} class="text-heading" />
      </ToolbarButton>
    </div>
  </Navbar>
</header>
