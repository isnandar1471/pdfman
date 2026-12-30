<script lang="ts">
  import ComingSoon from '#lib/components/ComingSoon.svelte';
  import { getToolById } from '#lib/data/tools.ts';

  const tool = getToolById('pdf-to-img');
</script>

<ComingSoon title={tool.title} desc={tool.desc} icon={tool.icon} />
