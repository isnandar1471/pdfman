<script lang="ts">
  import FileDropzone from '#lib/components/FileDropzone.svelte';
  import ToolPageLayout from '#lib/components/ToolPageLayout.svelte';

  const steps = ['Pilih file', 'Pilih halaman', 'Proses', 'Unduh'];
  let files = $state<File[]>([]);
</script>

<svelte:head>
  <title>Split PDF - PDFman</title>
</svelte:head>

<ToolPageLayout
  title="Split PDF"
  description="Pisahkan halaman PDF yang kamu butuhkan."
  {steps}
  activeStep={0}
>
  <FileDropzone bind:files buttonLabel="Pilih file PDF" />
</ToolPageLayout>
