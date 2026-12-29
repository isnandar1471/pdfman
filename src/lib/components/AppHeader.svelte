<script lang="ts">
  import {
    Badge,
    CloseButton,
    Drawer,
    Drawerhead,
    Navbar,
    NavBrand,
    SidebarDropdownWrapper,
    SidebarGroup,
    SidebarItem,
    Toggle,
    ToolbarButton
  } from 'flowbite-svelte';
  import { BarsOutline, MoonOutline } from 'flowbite-svelte-icons';
  import Logo from './Logo.svelte';
  import { tools } from '#lib/data/tools.ts';
  import { resolve } from '$app/paths';

  let drawerOpen = $state(false);
  let toolsExpanded = $state(true);
</script>

{#if drawerOpen}
  <Drawer
    bind:open={drawerOpen}
    placement="right"
    dismissable={false}
    aria-label="Menu"
    class="w-72 border-0 p-0 shadow-xl backdrop:bg-black/30"
  >
    <Drawerhead class="border-b border-border px-5 py-3">
      <NavBrand
        href={resolve('/')}
        class="gap-2 transition-opacity hover:opacity-80"
        onclick={() => (drawerOpen = false)}
      >
        <Logo size={20} />
        <span class="font-display text-sm font-semibold text-heading">PDFman</span>
      </NavBrand>

      {#snippet closeIcon()}
        <CloseButton
          name="Tutup menu"
          class="m-0 cursor-pointer rounded-full text-heading hover:bg-gray-100"
        />
      {/snippet}
    </Drawerhead>

    <nav class="flex flex-1 flex-col overflow-y-auto px-4 py-2">
      <SidebarGroup class="flex flex-col">
        <SidebarDropdownWrapper
          label="Kekuatan"
          bind:isOpen={toolsExpanded}
          aria-expanded={toolsExpanded}
          classes={{
            btn: 'cursor-pointer px-2 py-3 text-sm font-semibold text-heading hover:bg-transparent',
            span: 'ms-0',
            svg: 'text-body',
            ul: 'mb-1 flex flex-col py-0'
          }}
        >
          {#each tools as tool (tool.id)}
            <SidebarItem
              href={resolve(tool.href)}
              label={tool.title}
              spanClass=""
              aClass="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-body hover:bg-surface
    hover:text-heading"
              onclick={() => (drawerOpen = false)}
            >
              {#snippet icon()}
                <tool.icon size="md" class="text-brand-500" />
              {/snippet}
              {#snippet subtext()}
                {#if tool.soon}
                  <Badge
                    color="amber"
                    rounded
                    class="ml-auto px-2 text-[10px] font-semibold text-amber-700"
                  >
                    Segera
                  </Badge>
                {/if}
              {/snippet}
            </SidebarItem>
          {/each}
        </SidebarDropdownWrapper>

        <SidebarItem
          href={resolve('/how-it-works')}
          label="Cara Kerja"
          spanClass=""
          class="flex items-center px-2 py-3 text-sm font-semibold text-heading
            hover:text-brand-500"
          onclick={() => (drawerOpen = false)}
        />
        <SidebarItem
          href={resolve('/about')}
          label="Tentang"
          spanClass=""
          class="flex items-center px-2 py-3 text-sm font-semibold text-heading
            hover:text-brand-500"
          onclick={() => (drawerOpen = false)}
        />
      </SidebarGroup>

      <div class="my-2 border-t border-border"></div>

      <div class="flex items-center justify-between px-2 py-3">
        <span class="text-sm font-semibold text-heading">Mode gelap</span>
        <Toggle disabled aria-label="Ubah mode gelap" classes={{ span: 'me-0' }} />
      </div>
    </nav>
  </Drawer>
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
