<script lang="ts">
  interface Props {
    steps: string[];
    active: number; // 0-based
  }

  let { steps, active }: Props = $props();
</script>

<div class="flex flex-col gap-2.5">
  <div class="flex items-center justify-between">
    <span class="text-xs font-medium text-body">
      Langkah {active + 1} dari {steps.length}
    </span>
    <span class="text-sm font-semibold text-heading">{steps[active]}</span>
  </div>

  <ol class="grid gap-1.5" style="grid-template-columns: repeat({steps.length}, minmax(0, 1fr));">
    {#each steps as label, i (label)}
      <li class="flex flex-col gap-2.5" aria-current={i === active ? 'step' : undefined}>
        <span
          class={[
            'h-1.5 w-full rounded-[3px] transition-colors',
            i <= active ? 'bg-brand-500' : 'bg-[#e0e7ff]'
          ]}
        ></span>
        <span
          class={[
            'text-center text-xs leading-4',
            i === active && 'font-semibold text-heading',
            i < active && 'text-slate-600',
            i > active && 'text-muted'
          ]}
        >
          {label}
        </span>
      </li>
    {/each}
  </ol>
</div>
