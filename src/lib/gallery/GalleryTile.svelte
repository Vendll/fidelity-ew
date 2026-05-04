<script lang="ts">
  import { buildAssetUrl, buildSrcSet } from '$lib/directus';
  import { Skeleton } from '$lib/components/ui/skeleton';
  import { cn } from '$lib/utils';
  import { createEventDispatcher } from 'svelte';
  import { browser } from '$app/environment';

  let { item, sizes = '50vw' } = $props<{
    item: { image: string; alt?: string };
    sizes?: string;
  }>();

  const dispatch = createEventDispatcher<{ open: void }>();
  let loaded = $state(false);
  const isClient = browser;
  let previousSrc = $state('');
  let imageSrc = $derived(buildAssetUrl(item.image, { width: 640, format: 'webp', quality: 75 }));

  $effect(() => {
    if (imageSrc !== previousSrc) {
      previousSrc = imageSrc;
      loaded = false;
    }
  });
</script>

<button
  class="group relative overflow-hidden rounded-2xl shadow-sm transition will-change-transform hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aspect-square"
  aria-label={item.alt ?? 'Kép megnyitása'}
  onclick={() => dispatch('open')}
>
  {#if isClient && !loaded}
    <Skeleton class="absolute inset-0 transition-opacity duration-300" />
  {/if}
  <img
    src={imageSrc}
    srcset={buildSrcSet(item.image)}
    sizes={sizes}
    alt={item.alt ?? 'Galéria kép'}
    class={cn('h-full w-full object-cover transition-opacity duration-300', loaded ? 'opacity-100' : 'opacity-0')}
    loading="lazy"
    decoding="async"
    onload={() => (loaded = true)}
  />
</button>
