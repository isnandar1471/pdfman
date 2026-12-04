<script lang="ts">
  import { getRecentToolItem, type RecentToolItem } from '#lib/utils/recent-tools.ts';
  import { resolve } from '$app/paths';
  import { ShieldCheckOutline } from 'flowbite-svelte-icons';
  import { onMount } from 'svelte';

  let recentTools = $state<RecentToolItem[]>([]);

  onMount(() => {
    recentTools = getRecentToolItem();
  });
</script>

{#if recentTools.length > 0}
  <section aria-labelledby="recent-tools-heading" class="flex flex-col gap-3 pt-6">
    <div class="flex items-center justify-between px-5">
      <h2
        id="recent-tools-heading"
        class="text-lg font-semibold text-heading"
        style="font-family: 'Plus Jakarta Sans', sans-serif;"
      >
        Terakhir kamu pakai
      </h2>

      <div class="flex items-center gap-1 text-[#047857]">
        <ShieldCheckOutline width={14} height={14} />
        <span class="text-xs font-medium">Lokal</span>
      </div>
    </div>

    <div class="flex gap-2.5 overflow-x-auto px-5 pb-1">
      {#each recentTools as tool (tool.id)}
        <a
          href={resolve(tool.href)}
          class="flex shrink-0 items-center gap-2.5 rounded-xl border border-border bg-white py-2.5
            pr-3.5 pl-2.5 transition-shadow hover:shadow-sm"
        >
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-icon-bg">
            <tool.icon width={16} height={16} class="text-brand-500" />
          </div>

          <div class="flex flex-col gap-0.5">
            <span class="text-sm font-semibold whitespace-nowrap text-heading">
              {tool.title}
            </span>
            <span class="text-xs whitespace-nowrap text-body">
              {tool.relativeTime}
            </span>
          </div>
        </a>
      {/each}
    </div>
  </section>
{/if}
