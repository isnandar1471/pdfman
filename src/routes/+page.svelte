<script lang="ts">
	import { resolve } from '$app/paths';
	import { fade, fly } from 'svelte/transition';

	// State
	let drawerOpen = $state(false);
	let toolsExpanded = $state(true); // accordion Tools di drawer

	// Data tools - nanti bisa dipindah ke file terpisah
	const tools = [
		{
			id: 'merge',
			title: 'Merge PDF',
			desc: 'Gabungkan beberapa PDF.',
			href: '/merge',
			soon: false,
			icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4337CA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H2v6"/><path d="M2 3l6 6"/><path d="M16 3h6v6"/><path d="M22 3l-6 6"/><path d="M8 21H2v-6"/><path d="M2 21l6-6"/><path d="M16 21h6v-6"/><path d="M22 21l-6-6"/></svg>`
		},
		{
			id: 'split',
			title: 'Split PDF',
			desc: 'Pisahkan halaman PDF.',
			href: '/split',
			soon: false,
			icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4337CA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="16" r="3"/><circle cx="6" cy="16" r="3"/><circle cx="12" cy="8" r="3"/><path d="M18 13v-1a4 4 0 0 0-4-4h-1"/><path d="M6 13v-1a4 4 0 0 1 4-4h1"/></svg>`
		},
		{
			id: 'rotate',
			title: 'Rotate PDF',
			desc: 'Putar halaman PDF.',
			href: '/rotate',
			soon: false,
			icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4337CA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6"/><path d="M21.34 15.57a10 10 0 1 1-.57-8.38"/></svg>`
		},
		{
			id: 'delete',
			title: 'Hapus Halaman',
			desc: 'Buang halaman yang tidak perlu.',
			href: '/delete',
			soon: false,
			icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4337CA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>`
		},
		{
			id: 'img-to-pdf',
			title: 'Gambar ke PDF',
			desc: 'Ubah JPG/PNG jadi PDF.',
			href: '/img-to-pdf',
			soon: false,
			icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4337CA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`
		},
		{
			id: 'pdf-to-img',
			title: 'PDF ke Gambar',
			desc: 'Ekspor halaman jadi gambar.',
			href: '/pdf-to-img',
			soon: true,
			icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4337CA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`
		}
	] as const;

	const ethics = [
		{
			title: 'Tanpa upload',
			desc: 'File diproses langsung di browser.',
			icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4337CA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/><line x1="2" y1="2" x2="22" y2="22" stroke-width="2"/></svg>`
		},
		{
			title: 'Tanpa akun',
			desc: 'Langsung pakai tanpa login.',
			icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4337CA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`
		},
		{
			title: 'Bisa offline',
			desc: 'Tetap jalan tanpa internet.',
			icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4337CA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.56 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`
		}
	];
</script>

<svelte:head>
	<title>PDFman - Pahlawan untuk setiap PDF-mu</title>
</svelte:head>

<!-- Drawer overlay + panel -->
{#if drawerOpen}
	<!-- Overlay gelap - klik untuk tutup -->
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="fixed inset-0 z-40 bg-black/30"
		transition:fade={{ duration: 200 }}
		onclick={() => (drawerOpen = false)}
	></div>

	<!-- Panel drawer -->
	<div
		class="fixed top-0 right-0 z-50 flex h-full w-72 flex-col bg-white shadow-xl"
		transition:fly={{ x: 300, duration: 250, opacity: 1 }}
	>
		<!-- Drawer header -->
		<div class="flex items-center justify-between border-b border-border px-5 py-3">
			<div class="flex items-center gap-2">
				<svg width="20" height="20" viewBox="0 0 29 29" fill="none">
					<path
						d="M14.5 2L4 7.5V15C4 20.5 8.7 25.6 14.5 27C20.3 25.6 25 20.5 25 15V7.5L14.5 2Z"
						fill="#4337CA"
					/>
					<rect x="10" y="10" width="9.5" height="11.5" rx="1" fill="#FBBD24" />
					<rect x="16.5" y="10" width="3" height="3" fill="#4337CA" />
				</svg>
				<span
					class="text-sm font-semibold text-heading"
					style="font-family: 'Plus Jakarta Sans', sans-serif;"
				>
					PDFman
				</span>
			</div>
			<button
				class="flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100"
				aria-label="Tutup menu"
				onclick={() => (drawerOpen = false)}
			>
				<svg
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					stroke="#0f1729"
					stroke-width="2"
					stroke-linecap="round"
				>
					<line x1="18" y1="6" x2="6" y2="18" />
					<line x1="6" y1="6" x2="18" y2="18" />
				</svg>
			</button>
		</div>

		<!-- Drawer body -->
		<nav class="flex flex-1 flex-col overflow-y-auto px-4 py-2">
			<!-- Accordion Tools -->
			<button
				class="flex w-full items-center justify-between px-2 py-3 text-sm font-semibold text-heading"
				onclick={() => (toolsExpanded = !toolsExpanded)}
			>
				Tools
				<svg
					width="16"
					height="16"
					viewBox="0 0 24 24"
					fill="none"
					stroke="#64748b"
					stroke-width="2"
					stroke-linecap="round"
					class="transition-transform duration-200"
					style="transform: rotate({toolsExpanded ? 180 : 0}deg)"
				>
					<polyline points="6 9 12 15 18 9" />
				</svg>
			</button>

			{#if toolsExpanded}
				<div class="mb-1 flex flex-col">
					{#each tools as tool (tool.id)}
						<a
							href={resolve(tool.href)}
							class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-body hover:bg-surface hover:text-heading"
							onclick={() => (drawerOpen = false)}
						>
							<!-- eslint-disable-next-line svelte/no-at-html-tags -->
							{@html tool.icon}
							{tool.title}
							{#if tool.soon}
								<span
									class=" ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700"
								>
									Segera
								</span>
							{/if}
						</a>
					{/each}
				</div>
			{/if}

			<!-- Link lainnya -->
			<a
				href={resolve('/how-it-works')}
				class="flex items-center px-2 py-3 text-sm font-semibold text-heading hover:text-brand-500"
				onclick={() => (drawerOpen = false)}
			>
				Cara Kerja
			</a>
			<a
				href={resolve('/about')}
				class="flex items-center px-2 py-3 text-sm font-semibold text-heading hover:text-brand-500"
				onclick={() => (drawerOpen = false)}
			>
				About
			</a>

			<!-- Divider -->
			<div class="my-2 border-t border-border"></div>

			<!-- Dark mode toggle -->
			<div class="flex items-center justify-between px-2 py-3">
				<span class="text-sm font-semibold text-heading">Mode gelap</span>
				<!-- Toggle switch (placeholder, fungsional nanti) -->
				<button
					class="relative h-6 w-11 rounded-full bg-gray-200 transition-colors"
					role="switch"
					aria-checked="false"
					aria-label="Toggle dark mode"
				>
					<span
						class="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
					></span>
				</button>
			</div>
		</nav>
	</div>
{/if}

<!-- Navbar -->
<header class="flex items-center justify-between border-b border-border bg-white px-5 py-3">
	<!-- Logo -->
	<div class="flex items-center gap-2">
		<!-- Emblem kecil -->
		<!-- TODO: ganti pakai file -->
		<svg width="29" height="29" viewBox="0 0 29 29" fill="none">
			<path
				d="M14.5 2L4 7.5V15C4 20.5 8.7 25.6 14.5 27C20.3 25.6 25 20.5 25 15V7.5L14.5 2Z"
				fill="#4337CA"
			/>
			<rect x="10" y="10" width="9.5" height="11.5" rx="1" fill="#FBBD24" />
			<rect x="16.5" y="10" width="3" height="3" fill="#4337CA" />
		</svg>
		<span
			class="text-[17px] font-bold text-heading"
			style="font-family: 'Plus Jakarta Sans', sans-serif;"
		>
			PDFman
		</span>
	</div>

	<!-- Action -->
	<div class="flex items-center gap-3">
		<!-- Dark mode toggle placeholder -->
		<button
			class="flex h-8 w-8 items-center justify-center rounded-full border border-border"
			aria-label="Toggle dark mode"
		>
			🌙
		</button>
		<!-- Hamburger -->
		<button
			class="flex h-8 w-8 items-center justify-center"
			aria-label="Open menu"
			onclick={() => (drawerOpen = true)}
		>
			<!-- TODO: ganti pakai package icon -->
			<svg
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				stroke="#0f1729"
				stroke-width="2"
				stroke-linecap="round"
			>
				<line x1="3" y1="6" x2="21" y2="6" />
				<line x1="3" y1="12" x2="21" y2="12" />
				<line x1="3" y1="18" x2="21" y2="18" />
			</svg>
		</button>
	</div>
</header>

<!-- Hero -->
<section class="flex flex-col items-center gap-4 bg-surface px-5 pt-12 pb-10 text-center">
	<!-- Emblem besar -->
	<!-- TODO: ganti pakai file -->
	<svg width="56" height="56" viewBox="0 0 56 56" fill="none">
		<path d="M28 4L8 14V28C8 39 17 48.8 28 52C39 48.8 48 39 48 28V14L28 4Z" fill="#4337CA" />
		<rect x="19" y="20" width="18" height="22" rx="2" fill="#FBBD24" />
		<rect x="31" y="20" width="6" height="6" fill="#4337CA" />
	</svg>

	<!-- Badge -->
	<div
		class="flex items-center gap-1.5 rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-3 py-1.5"
	>
		<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="2">
			<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
			<polyline points="9 12 11 14 15 10" />
		</svg>
		<span class="text-xs font-medium text-[#047857]">Diproses lokal di perangkatmu</span>
	</div>

	<!-- Headline -->
	<h1
		class="text-[36px] leading-10.5 font-extrabold tracking-tight text-heading"
		style="font-family: 'Plus Jakarta Sans', sans-serif;"
	>
		Pahlawan untuk setiap
		<!-- "PDF-mu" berwarna brand -->
		<span class="text-brand-500">PDF-mu</span>
	</h1>

	<!-- Subtitle -->
	<p class="text-base leading-6 text-body">
		Gratis, tanpa akun, dan file-mu tak pernah meninggalkan perangkatmu.
	</p>
</section>

<!-- Tools -->
<section class="flex flex-col gap-3 px-5 py-10">
	<h2
		class="mb-0 text-2xl font-bold text-heading"
		style="font-family: 'Plus Jakarta Sans', sans-serif;"
	>
		Pilih kekuatanmu
	</h2>

	{#each tools as tool (tool.id)}
		<a
			href={resolve(tool.href)}
			class="flex items-center gap-3.5 rounded-xl border border-border bg-white px-4 py-4 shadow-[0_2px_6px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-md"
		>
			<!-- Icon badge -->
			<div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-icon-bg">
				<!-- placeholder icon - nanti diganti XVG per tool -->
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				{@html tool.icon}
			</div>

			<!-- Text -->
			<div class="flex flex-1 flex-col gap-1">
				<div class="flex items-center gap-2">
					<span class="text-sm font-semibold text-heading">{tool.title}</span>
					{#if tool.soon}
						<span
							class="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700"
						>
							Segera
						</span>
					{/if}
				</div>
				<span class="text-sm text-body">{tool.desc}</span>
			</div>

			<!-- Chevron -->
			<!-- TODO: ganti pakai package icon -->
			<svg
				width="18"
				height="18"
				viewBox="0 0 24 24"
				fill="none"
				stroke="#94a3b8"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<polyline points="9 18 15 12 9 6" />
			</svg>
		</a>
	{/each}
</section>

<!-- Kode etik -->
<section class="flex flex-col gap-6 bg-surface px-5 py-10">
	<h2 class="text-2xl font-bold text-heading" style="font-family: 'Plus Jakarta Sans', sans-serif;">
		Kode etik PDFman
	</h2>

	<div class="flex flex-col gap-6">
		{#each ethics as point (point.title)}
			<div class="flex items-center gap-3.5">
				<!-- Icon bedge bulat -->
				<div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-icon-bg">
					<!-- eslint-disable-next-line svelte/no-at-html-tags, svelte/no-at-html-tags -->
					{@html point.icon}
				</div>
				<div class="flex flex-col gap-0.5">
					<span class="text-sm font-semibold text-heading">{point.title}</span>
					<span class="text-sm text-body">{point.desc}</span>
				</div>
			</div>
		{/each}
	</div>

	<!-- Button secondary -->
	<a
		href={resolve('/about')}
		class="flex w-full items-center justify-center rounded-lg border border-border-soft bg-white px-5 py-3 text-sm font-medium text-heading transition-colors hover:bg-gray-50"
	>
		Ungkap rahasia kekuatannya →
	</a>
</section>

<!-- Footer -->
<footer class="border-t border-border px-5 py-8">
	<div class="mb-2 flex items-center gap-2">
		<svg width="20" height="20" viewBox="0 0 29 29" fill="none">
			<path
				d="M14.5 2L4 7.5V15C4 20.5 8.7 25.6 14.5 27C20.3 25.6 25 20.5 25 15V7.5L14.5 2Z"
				fill="#4337CA"
			/>
			<rect x="9" y="9" width="9" height="11" rx="1" fill="#FBBD24" />
			<rect x="15" y="9" width="3" height="3" fill="#4337CA" />
		</svg>
		<span
			class="text-sm font-bold text-heading"
			style="font-family: 'Plus Jakarta Sans', sans-serif;"
		>
			PDFman
		</span>
	</div>

	<p class="mb-4 text-sm text-body">Pahlawan PDF yang bekerja 100% di browsermu.</p>
	<div class="flex gap-4 text-sm text-body">
		<a href={resolve('/how-it-works')} class="hover:text-brand-500">Cara Kerja</a>
		<a href={resolve('/about')} class="hover:text-brand-500">About</a>
		<a href="https://github.com/isnandar1471/pdfman" class="hover:text-brand-500">Github</a>
	</div>
	<p class="mt-4 text-xs text-muted">© 2026 PDFman · Proyek portfolio</p>
</footer>
