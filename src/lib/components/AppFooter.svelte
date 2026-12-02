<script lang="ts">
  import { resolve } from '$app/paths';
  import Logo from './Logo.svelte';
</script>

<footer class="border-t border-border bg-surface px-5 py-8">
  <a
    href={resolve('/')}
    class="mb-2 inline-flex items-center gap-2 transition-opacity hover:opacity-80"
  >
    <Logo size={20} />
    <span class=" font-display text-sm font-bold text-heading">PDFman</span>
  </a>

  <p class="mb-4 text-sm text-body">Pahlawan PDF yang bekerja 100% di browsermu.</p>

  <div class="flex gap-4 text-sm text-body">
    <a href={resolve('/how-it-works')} class="hover:text-brand-500">Cara Kerja</a>
    <a href={resolve('/about')} class="hover:text-brand-500">Tentang</a>
    <a href="https://github.com/isnandar1471/pdfman" class="hover:text-brand-500">GitHub</a>
  </div>

  <p class="mt-4 text-xs text-muted">&copy; 2026 PDFman &middot; Proyek portfolio</p>
</footer>
