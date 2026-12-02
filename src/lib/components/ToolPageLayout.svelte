<script lang="ts">
  import { ShieldCheckOutline } from 'flowbite-svelte-icons';
  import AppFooter from './AppFooter.svelte';
  import AppHeader from './AppHeader.svelte';
  import Stepper from './Stepper.svelte';
  import { resolve } from '$app/paths';
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    description: string;
    steps: string[];
    activeStep?: number;
    privacyNote?: string;
    children: Snippet;
    actions?: Snippet;
  }
  let {
    title,
    description,
    steps,
    activeStep = 0,
    privacyNote = 'PDFman bekerja di perangkatmu. Tak ada yang diupload.',
    children,
    actions
  }: Props = $props();
</script>

<AppHeader />

<main class="mx-auto w-full max-w-md px-5 pt-4 pb-10">
  <nav aria-label="Breadcrumb" class="mb-4 text-xs text-body">
    <a href={resolve('/')} class="hover:text-brand-500">Markas</a>
    <span class="mx-1.5 text-muted">/</span>
    <span class="font-medium text-heading">{title}</span>
  </nav>

  <h1 class="font-display text-[28px] leading-9 font-extrabold tracking-tight text-heading">
    {title}
  </h1>
  <p class="mt-2 text-sm leading-5 text-body">{description}</p>

  <div class="mt-8">
    <Stepper {steps} active={activeStep} />
  </div>

  <div class="mt-8">
    {@render children()}
  </div>

  {#if actions}
    <div class="mt-6">
      {@render actions()}
    </div>
  {/if}

  <p class="mt-6 flex items-start gap-1.5 text-xs text-body">
    <ShieldCheckOutline width={14} height={14} class="mt-px shrink-0 text-[#047857]" />
    <span>{privacyNote}</span>
  </p>
</main>

<AppFooter />
