<script lang="ts">
  interface Props {
    size?: number | string; // 29, 20, 56, atau "2rem"
    class?: string;
    label?: string; // isi jika logo berdiri sendiri; kosong jika dekat teks "PDFMan"
  }

  let { size = 29, class: className = '', label }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 29 29"
  fill="none"
  class={className}
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : true}
>
  {#if label}<title>{label}</title>{/if}
  <path
    d="M14.5 2L4 7.5V15C4 20.5 8.7 25.6 14.5 27C20.3 25.6 25 20.5 25 15V7.5L14.5 2Z"
    fill="#4337CA"
  />
  <rect x="10" y="10" width="9.5" height="11.5" rx="1" fill="#FBBD24" />
  <rect x="16.5" y="10" width="3" height="3" fill="#4337CA" />
</svg>
