<script lang="ts">
  interface Props {
    steps: string[];
    active: number; // 0-based
  }

  let { steps, active }: Props = $props();
  const inset = $derived(50 / steps.length);
  const progress = $derived((active / Math.max(steps.length - 1, 1)) * (100 - 2 * inset));
</script>

<div class="flex flex-col gap-3">
  <div class="flex items-center justify-between text-xs">
    <span class="text-body">Langkah {active + 1} dari {steps.length} </span>
    <span class="font-semibold text-brand-500">{steps[active]}</span>
  </div>

  <ol class="relative grid" style="grid-template-columns: repeat({steps.length}, minmax(0, 1fr));">
    <span
      class="absolute top-3 h-0.5 bg-border"
      style="left: {inset}%; right: {inset}%;"
      aria-hidden="true"
    ></span>
    <span
      class="absolute top-3 h-0.5 bg-brand-500 transition-[width] duration-300"
      style="left: {inset}%; width: {progress}%;"
      aria-hidden="true"
    ></span>

    {#each steps as label, i (label)}
      <li
        class=" relative z-10 flex flex-col items-center gap-1.5"
        aria-current={i === active ? 'step' : undefined}
      >
        <span
          class={[
            'flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-bold transition-colors',
            i < active && 'border-brand-500 bg-brand-500 text-white',
            i === active && 'border-brand-500 bg-white text-brand-500',
            i > active && 'border-border-soft bg-white text-muted'
          ]}
        >
          {#if i < active}
            &check;
          {:else}
            {i + 1}
          {/if}
        </span>
        <span
          class={[
            'text-center text-[10px] leading-tight',
            i <= active && 'font-semibold text-heading',
            i > active && 'text-muted'
          ]}
        >
          {label}
        </span>
      </li>
    {/each}
  </ol>
</div>
