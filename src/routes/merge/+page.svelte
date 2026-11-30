<script lang="ts">
	import FileDropzone from '#lib/components/FileDropzone.svelte';
	import ToolPageLayout from '#lib/components/ToolPageLayout.svelte';

	const steps = ['Pilih file', 'Atur urutan', 'Proses', 'Download'];
	let files = $state<File[]>([]);
</script>

<svelte:head>
	<title>Merge PDF - PDFman</title>
</svelte:head>

<ToolPageLayout
	title="Merge PDF"
	description="Gabungkan beberapa file PDF menjadi satu dokumen."
	{steps}
	activeStep={0}
>
	<FileDropzone bind:files />

	{#snippet actions()}
		<button
			type="button"
			disabled={files.length < 2}
			class="w-full rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-muted"
		>
			Lanjut: atur urutan &rarr;
		</button>
	{/snippet}
</ToolPageLayout>
