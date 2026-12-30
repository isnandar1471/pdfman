<script lang="ts">
  import ComingSoon from '#lib/components/ComingSoon.svelte';
  import { getToolById } from '#lib/data/tools.ts';

  const tool = getToolById('img-to-pdf');
</script>

<ComingSoon title={tool.title} desc={tool.desc} icon={tool.icon} />
