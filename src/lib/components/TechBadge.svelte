<script lang="ts">
  interface Props {
    label: string;
  }

  let { label }: Props = $props();
</script>

<span
  class="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-3
    py-1.5 text-xs font-medium text-brand-500"
>
  <span class="h-3 w-3 rounded-full bg-brand-500/80" aria-hidden="true"></span>
  {label}
</span>
