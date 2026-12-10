<script lang="ts">
  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();
</script>

<svg class={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
  <circle cx="5.5" cy="3.5" r="1.25" />
  <circle cx="10.5" cy="3.5" r="1.25" />
  <circle cx="5.5" cy="8" r="1.25" />
  <circle cx="10.5" cy="8" r="1.25" />
  <circle cx="5.5" cy="12.5" r="1.25" />
  <circle cx="10.5" cy="12.5" r="1.25" />
</svg>
