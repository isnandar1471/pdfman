<script lang="ts">
  import {
    Footer,
    FooterBrand,
    FooterCopyright,
    FooterLink,
    FooterLinkGroup,
    type FooterLinkProps,
    P
  } from 'flowbite-svelte';

  import { resolve } from '$app/paths';

  import { tw } from '#lib/utils/tw.ts';
  import Logo from './Logo.svelte';

  const linkClasses: FooterLinkProps['classes'] = {
    link: tw('hover:text-brand-500 hover:no-underline')
  };
</script>

<Footer footerType="sitemap" class="border-t border-border bg-surface px-5 py-8">
  <FooterBrand
    href={resolve('/')}
    aClass="mb-2 inline-flex gap-2 transition-opacity hover:opacity-80"
  >
    <Logo size={20} />
    <span class="font-display text-sm font-bold text-heading">PDFman</span>
  </FooterBrand>

  <P size="sm" class="mb-4 text-body">Pahlawan PDF yang bekerja 100% di browsermu.</P>

  <FooterLinkGroup class="flex text-sm text-body">
    <FooterLink href={resolve('/how-it-works')} classes={linkClasses}>Cara Kerja</FooterLink>
    <FooterLink href={resolve('/about')} classes={linkClasses}>Tentang</FooterLink>
    <FooterLink href="https://github.com/isnandar1471/pdfman" classes={linkClasses}>
      GitHub
    </FooterLink>
  </FooterLinkGroup>

  <FooterCopyright
    by="PDFman"
    copyrightMessage="· Proyek portfolio"
    class="mt-4 text-xs text-muted sm:text-left"
    classes={{ bySpan: 'ms-0' }}
  />
</Footer>
