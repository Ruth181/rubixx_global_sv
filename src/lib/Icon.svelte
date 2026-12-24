<script>
  import { icons } from './icons.js';
  let { name, size = 20 } = $props();
  const icon = $derived(icons[name] ?? icons.link); // unknown names fall back to a link icon
</script>

<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false"
  fill={icon.stroke ? 'none' : 'currentColor'}
  stroke={icon.stroke ? 'currentColor' : 'none'}
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  {@html icon.svg}
</svg>
