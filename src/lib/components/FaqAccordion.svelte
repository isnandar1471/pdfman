<script lang="ts">
  import { ChevronDownOutline } from 'flowbite-svelte-icons';
  import { untrack } from 'svelte';
  import { slide } from 'svelte/transition';

  interface FaqItem {
    question: string;
    answer: string;
  }

  interface Props {
    items: FaqItem[];
    initialOpen?: number | null;
  }

  let { items, initialOpen = 0 }: Props = $props();
  let open = $state<number | null>(untrack(() => initialOpen));
</script>

<div class="overflow-hidden rounded-xl border border-border bg-white">
  {#each items as item, i (item.question)}
    <div class="border-border" class:border-b={i < items.length - 1}>
      <button
        type="button"
        class={[
          `flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left text-sm
          font-semibold text-heading`,
          open === i ? 'bg-surface' : 'hover:bg-surface'
        ]}
        aria-expanded={open === i}
        aria-controls={open === i ? `faq-answer-${i}` : undefined}
        onclick={() => (open = open === i ? null : i)}
      >
        {item.question}
        <ChevronDownOutline
          width={16}
          height={16}
          class="shrink-0 text-body transition-transform duration-200"
          style="transform: rotate({open === i ? 180 : 0}deg);"
        />
      </button>

      {#if open === i}
        <div
          id="faq-answer-{i}"
          transition:slide={{ duration: 180 }}
          class="bg-surface px-4 pb-4 text-sm leading-5 text-body"
        >
          {item.answer}
        </div>
      {/if}
    </div>
  {/each}
</div>
