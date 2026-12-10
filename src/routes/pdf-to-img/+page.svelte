<script lang="ts">
  import { getToolById } from '#lib/data/tools.ts';

  const tool = getToolById('pdf-to-img');
</script>

<svelte:head>
  <title>{tool.title} - PDFman</title>
</svelte:head>
