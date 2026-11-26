<svelte:head>
  <title>PDFman - Pahlawan untuk setiap PDF-mu</title>
</svelte:head>

<script lang="ts">
	import { resolve } from "$app/paths";

  // Data tools - nanti bisa dipindah ke file terpisah
  const tools = [
    {
      id: 'merge',
      title: 'Merge PDF',
      desc: 'Gabungkan beberapa PDF.',
      href: '/merge',
      soon: false,
    },
        {
      id: 'split',
      title: 'Split PDF',
      desc: 'Pisahkan halaman PDF.',
      href: '/split',
      soon: false,
    },
    {
      id: 'rotate',
      title: 'Rotate PDF',
      desc: 'Putar halaman PDF.',
      href: '/rotate',
      soon: false,
    },
    {
      id: 'delete',
      title: 'Hapus Halaman',
      desc: 'Buang halaman yang tidak perlu.',
      href: '/delete',
      soon: false,
    },
    {
      id: 'img-to-pdf',
      title: 'Gambar ke PDF',
      desc: 'Ubah JPG/PNG jadi PDF.',
      href: '/img-to-pdf',
      soon: false,
    },
    {
      id: 'pdf-to-img',
      title: 'PDF ke Gambar',
      desc: 'Ekspor halaman jadi gambar.',
      href: '/pdf-to-img',
      soon: true,
    },
  ] as const;

  const ethics = [
    {
      icon: '⬆️',
      title: 'Tanpa upload',
      desc: 'File diproses langsung di browser.',
    },
    {
      icon: '👤',
      title: 'Tanpa akun',
      desc: 'Langsung pakai tanpa login.',
    },
    {
      icon: '📶',
      title: 'Bisa offline',
      desc: 'Tetap jalan tanpa internet.',
    },
  ]
</script>

<!-- Navbar -->
<header class="flex items-center justify-between px-5 py-3 bg-white border-b border-border">
  <!-- Logo -->
  <div class="flex  items-center gap-2">
    <!-- Emblem kecil -->
    <!-- TODO: ganti pakai file -->
    <svg width="29" height="29" viewBox="0 0 29 29" fill="none">
      <path d="M14.5 2L4 7.5V15C4 20.5 8.7 25.6 14.5 27C20.3 25.6 25 20.5 25 15V7.5L14.5 2Z" fill="#4337CA"/>
      <rect x="10" y="10" width="9.5" height="11.5" rx="1" fill="#FBBD24"/>
      <rect x="16.5" y="10" width="3" height="3" fill="#4337CA"/>
    </svg>
    <span class="font-bold text-[17px] text-heading" style="font-family: 'Plus Jakarta Sans', sans-serif;">
      PDFman
    </span>
  </div>

  <!-- Action -->
  <div class="flex items-center gap-3">
    <!-- Dark mode toggle placeholder -->
    <button class="w-8 h-8 flex items-center justify-center rounded-full border border-border" aria-label="Toggle dark mode">
      🌙
    </button>
    <!-- Hamburger -->
    <button class="w-8 h-8 flex items-center justify-center" aria-label="Open menu">
      <!-- TODO: ganti pakai package icon -->
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0f1729" stroke-width="2" stroke-linecap="round">
        <line x1="3" y1="6" x2="21" y2="6"/>
        <line x1="3" y1="12" x2="21" y2="12"/>
        <line x1="3" y1="18" x2="21" y2="18"/>
      </svg>
    </button>
   </div>
</header>

<!-- Hero -->
<section class="bg-surface px-5 pt-12 pb-10 flex flex-col items-center text-center gap-4">
  <!-- Emblem besar -->
   <!-- TODO: ganti pakai file -->
  <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
    <path d="M28 4L8 14V28C8 39 17 48.8 28 52C39 48.8 48 39 48 28V14L28 4Z" fill="#4337CA"/>
    <rect x="19" y="20" width="18" height="22" rx="2" fill="#FBBD24"/>
    <rect x="31" y="20" width="6" height="6" fill="#4337CA"/>
  </svg>

  <!-- Badge -->
   <div class="flex items-center gap-1.5 px-3 py-1.5 bg-[#ecfdf5] border border-[#a7f3d0] rounded-full">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      <polyline points="9 12 11 14 15 10"/>
    </svg>
    <span class="text-xs font-medium text-[#047857]">Diproses lokal di perangkatmu</span>
   </div>
  
  <!-- Headline -->
  <h1 class="text-[36px] font-extrabold leading-10.5 tracking-tight text-heading"
  style="font-family: 'Plus Jakarta Sans', sans-serif;"
  >Pahlawan untuk setiap 
    <!-- "PDF-mu" berwarna brand -->
     <span class="text-brand-500">PDF-mu</span>
  </h1>

  <!-- Subtitle -->
   <p class="text-base text-body leading-6 ">Gratis, tanpa akun, dan file-mu tak pernah meninggalkan perangkatmu.</p>
</section>

<!-- Tools -->
<section class="px-5 py-10 flex flex-col gap-3">
  <h2 class="text-2xl font-bold text-heading mb-0"
  style="font-family: 'Plus Jakarta Sans', sans-serif;">
    Pilih kekuatanmu
  </h2>

  {#each tools as tool (tool.id)}
    <a href={resolve(tool.href)} class="flex items-center gap-3.5 px-4 py-4 rounded-xl border border-border shadow-[0_2px_6px_rgba(15,23,42,0.05)] hover:shadow-md transition-shadow bg-white">
      <!-- Icon badge -->
       <div class="w-10 h-10 rounded-[10px] bg-icon-bg  shrink-0 flex items-center justify-center">
       <!-- placeholder icon - nanti diganti XVG per tool -->
       <span class="text-brand-500 text-sm font-bold">
        {tool.id[0].toUpperCase()}
       </span>
       </div>

       <!-- Text -->
        <div class="flex-1 flex flex-col gap-1">
          <div class="flex items-center gap-2">
            <span class="text-sm font-semibold text-heading">{tool.title}</span>
            {#if tool.soon}
              <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Segera</span>
            {/if}
          </div>
          <span class="text-sm text-body">{tool.desc}</span>
        </div>

        <!-- Chevron -->
         <!-- TODO: ganti pakai package icon -->
         <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    </a>
  {/each}
</section>

<!-- Kode etik -->
<section class="bg-surface px-5 py-10 flex flex-col gap-6">

  <h2 class="text-2xl font-bold text-heading " style="font-family: 'Plus Jakarta Sans', sans-serif;">Kode etik PDFman</h2>

  <div class="flex flex-col gap-6">
    {#each ethics as point (point.title)}
      <div class="flex items-center gap-3.5">
        <!-- Icon bedge bulat -->
         <div class="w-10 h-10 rounded-full bg-icon-bg shrink-0 flex items-center justify-center text-lg">
          {point.icon}
         </div>
         <div class="flex flex-col gap-0.5">
          <span class="text-sm font-semibold text-heading ">{point.title}</span>
          <span class="text-sm text-body">{point.desc}</span>
         </div>
      </div>
    {/each}
  </div>

  <!-- Button secondary -->
   <a href={resolve('/about')} class="w-full flex items-center justify-center px-5 py-3 rounded-lg border border-border-soft bg-white text-sm font-medium text-heading hover:bg-gray-50 transition-colors">
  Ungkap rahasia kekuatannya -></a>
</section>

<!-- Footer -->
 <footer class="px-5 py-8 border-t border-border">
  <div class="flex items-center gap-2 mb-2">
        <svg width="20" height="20" viewBox="0 0 29 29" fill="none">
      <path d="M14.5 2L4 7.5V15C4 20.5 8.7 25.6 14.5 27C20.3 25.6 25 20.5 25 15V7.5L14.5 2Z" fill="#4337CA"/>
      <rect x="9" y="9" width="9" height="11" rx="1" fill="#FBBD24"/>
      <rect x="15" y="9" width="3" height="3" fill="#4337CA"/>
    </svg>
    <span class="font-bold text-sm text-heading " style="font-family: 'Plus Jakarta Sans', sans-serif;">PDFman</span>
  </div>

  <p class="text-sm text-body mb-4">Pahlawah PDF yang bekerja 100% di browsermu.</p>
  <div class="flex gap-4 text-sm text-body">
    <a href={resolve('/how-it-works')} class="hover:text-brand-500">Cara Kerja</a>
    <a href={resolve('/about')} class="hover:text-brand-500">About</a>
    <a href="https://github.com/isnandar1471/pdfman" class="hover:text-brand-500">Github</a>
  </div>
  <p class="text-xs text-muted mt-4">© 2026 PDFman · Proyek portfolio</p>
 </footer>