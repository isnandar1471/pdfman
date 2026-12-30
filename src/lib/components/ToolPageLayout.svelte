<script lang="ts">
  import { ShieldCheckOutline } from 'flowbite-svelte-icons';
  import type { Snippet } from 'svelte';

  import { resolve } from '$app/paths';

  import AppFooter from './AppFooter.svelte';
  import AppHeader from './AppHeader.svelte';
  import Stepper from './Stepper.svelte';

  interface Props {
    title: string;
    description: string;
    steps: string[];
    activeStep?: number;
    privacyNote?: string;
    showPrivacyNote?: boolean;
    children: Snippet;
    actions?: Snippet;
  }
  let {
    title,
    description,
    steps,
    activeStep = 0,
    privacyNote = 'PDFman bekerja di perangkatmu. Tak ada yang diupload.',
    showPrivacyNote = true,
    children,
    actions
  }: Props = $props();
</script>

<AppHeader />

<main class="mx-auto w-full max-w-md px-5 pt-5 pb-8">
  <nav aria-label="Breadcrumb" class="mb-2 text-xs text-body">
    <a href={resolve('/')} class="hover:text-brand-500">Markas</a>
    <span class="mx-1.5 text-muted">/</span>
    <span class="font-medium text-heading">{title}</span>
  </nav>

  <h1 class="font-display text-[30px] leading-9 font-bold tracking-tight text-heading">
    {title}
  </h1>
  <p class="mt-2 text-base leading-6 text-body">{description}</p>

  <div class="mt-5">
    <Stepper {steps} active={activeStep} />
  </div>

  <div class="mt-5">
    {@render children()}
  </div>

  {#if actions}
    <div class="mt-5">
      {@render actions()}
    </div>
  {/if}

  {#if showPrivacyNote}
    <p class="mt-5 flex items-center justify-center gap-2 text-xs text-body">
      <ShieldCheckOutline width={14} height={14} class="shrink-0 text-[#047857]" />
      <span>{privacyNote}</span>
    </p>
  {/if}
</main>

<AppFooter />
