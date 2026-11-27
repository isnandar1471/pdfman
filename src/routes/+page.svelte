<script lang="ts">
	import {
		ExpandOutline,
		ShareNodesOutline,
		RefreshOutline,
		TrashBinOutline,
		ImageOutline,
		FileCirclePlusOutline,
		BanOutline,
		UserRemoveOutline,
		LinkBreakOutline,
		CloseOutline,
		ChevronDownOutline,
		BarsOutline,
		ShieldCheckOutline,
		ChevronRightOutline,
		MoonOutline
	} from 'flowbite-svelte-icons';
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
			soon: true,
			icon: ExpandOutline
		},
		{
			id: 'split',
			title: 'Split PDF',
			desc: 'Pisahkan halaman PDF.',
			href: '/split',
			soon: true,
			icon: ShareNodesOutline
		},
		{
			id: 'rotate',
			title: 'Rotate PDF',
			desc: 'Putar halaman PDF.',
			href: '/rotate',
			soon: true,
			icon: RefreshOutline
		},
		{
			id: 'delete',
			title: 'Hapus Halaman',
			desc: 'Buang halaman yang tidak perlu.',
			href: '/delete',
			soon: true,
			icon: TrashBinOutline
		},
		{
			id: 'img-to-pdf',
			title: 'Gambar ke PDF',
			desc: 'Ubah JPG/PNG jadi PDF.',
			href: '/img-to-pdf',
			soon: true,
			icon: ImageOutline
		},
		{
			id: 'pdf-to-img',
			title: 'PDF ke Gambar',
			desc: 'Ekspor halaman jadi gambar.',
			href: '/pdf-to-img',
			soon: true,
			icon: FileCirclePlusOutline
		}
	] as const;

	const ethics = [
		{
			title: 'Tanpa upload',
			desc: 'File diproses langsung di browser.',
			icon: BanOutline
		},
		{
			title: 'Tanpa akun',
			desc: 'Langsung pakai tanpa login.',
			icon: UserRemoveOutline
		},
		{
			title: 'Bisa offline',
			desc: 'Tetap jalan tanpa internet.',
			icon: LinkBreakOutline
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
				<CloseOutline width={18} height={18} class="text-heading" />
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
				<ChevronDownOutline
					class="text-body transition-transform duration-200"
					style="transform: rotate({toolsExpanded ? 180 : 0}deg)"
				/>
			</button>

			{#if toolsExpanded}
				<div class="mb-1 flex flex-col">
					{#each tools as tool (tool.id)}
						<a
							href={resolve(tool.href)}
							class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-body hover:bg-surface hover:text-heading"
							onclick={() => (drawerOpen = false)}
						>
							<tool.icon size="md" class="text-brand-500" />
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
			<MoonOutline width={18} height={18} class="text-heading" />
		</button>
		<!-- Hamburger -->
		<button
			class="flex h-8 w-8 items-center justify-center"
			aria-label="Open menu"
			onclick={() => (drawerOpen = true)}
		>
			<BarsOutline width={24} height={24} class="text-heading " />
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
		<ShieldCheckOutline width={14} height={14} class="text-[#047857]" />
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
				<tool.icon size="md" class="text-brand-500" />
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
			<ChevronRightOutline width={18} height={18} class="text-muted" />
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
					<point.icon size="md" class="text-brand-500" />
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
