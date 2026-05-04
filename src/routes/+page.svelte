<script lang="ts">
	import type { PageData } from './$types';
	import { buildAssetUrl, buildSrcSet } from '$lib/directus';
	import { Dialog, DialogContent } from '$lib/components/ui/dialog';
	import { Button } from '$lib/components/ui/button';
	import { browser } from '$app/environment';
	import DownloadIcon from '@lucide/svelte/icons/download';
	import ShareIcon from '@lucide/svelte/icons/share-2';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import GalleryTile from '$lib/gallery/GalleryTile.svelte';
	import {
		Pagination,
		PaginationContent,
		PaginationEllipsis,
		PaginationItem,
		PaginationLink,
		PaginationNextButton,
		PaginationPrevButton
	} from '$lib/components/ui/pagination';

	let { data } = $props<{ data: PageData }>();

	let lightboxOpen = $state(false);
	let activeIndex = $state(0);
	let gallerySection = $state<HTMLElement | null>(null);
	let hasScrolledForPageChange = false;

	let hasGallery = $derived(!!data.gallery?.length);

	const openLightbox = (idx: number) => {
		activeIndex = idx;
		lightboxOpen = true;
	};

	const sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw';
	const PAGE_SIZE = 24;
	let currentPage = $state(1);
	let totalItems = $derived(data.gallery?.length ?? 0);
	let pageCount = $derived(Math.max(1, Math.ceil(totalItems / PAGE_SIZE)));
	let pageOffset = $derived(Math.max(0, (currentPage - 1) * PAGE_SIZE));
	let pageItems = $derived(data.gallery?.slice(pageOffset, pageOffset + PAGE_SIZE) ?? []);
	let pageRangeStart = $derived(totalItems === 0 ? 0 : pageOffset + 1);
	let pageRangeEnd = $derived(Math.min(totalItems, pageOffset + PAGE_SIZE));

	$effect(() => {
		if (currentPage > pageCount) {
			currentPage = pageCount;
		} else if (currentPage < 1) {
			currentPage = 1;
		}
	});

	function getExt(mime?: string | null) {
		if (!mime) return '';
		if (mime.includes('jpeg')) return 'jpg';
		if (mime.includes('png')) return 'png';
		if (mime.includes('webp')) return 'webp';
		const parts = mime.split('/');
		return parts[1] ?? '';
	}

	async function download(item: { image: string; filename?: string | null; type?: string | null }) {
		if (!browser) return;
		try {
			const url = buildAssetUrl(item.image);
			const res = await fetch(url, { mode: 'cors' });
			const blob = await res.blob();
			const a = document.createElement('a');
			const objectUrl = URL.createObjectURL(blob);
			a.href = objectUrl;
			const ext = getExt(item.type) || 'bin';
			a.download = item.filename ?? `file-${item.image}.${ext}`;
			document.body.appendChild(a);
			a.click();
			a.remove();
			URL.revokeObjectURL(objectUrl);
		} catch (e) {
			console.error('Download failed', e);
		}
	}

	async function share(item: { image: string; alt?: string }) {
		if (!browser) return;
		const url = buildAssetUrl(item.image);
		try {
			if (navigator.share) {
				await navigator.share({ title: item.alt ?? 'Fotó', url });
			} else if (navigator.clipboard) {
				await navigator.clipboard.writeText(url);
				alert('Hivatkozás vágólapra másolva');
			} else {
				prompt('Másold ezt a hivatkozást:', url);
			}
		} catch (e) {
			console.error('Share failed', e);
		}
	}

	function scrollToGallery() {
		if (!browser) return;
		(gallerySection ?? document.getElementById('gallery'))?.scrollIntoView({
			behavior: 'smooth',
			block: 'start'
		});
	}

	$effect(() => {
		currentPage;
		if (!browser) return;
		if (!hasScrolledForPageChange) {
			hasScrolledForPageChange = true;
			return;
		}
		queueMicrotask(() => {
			gallerySection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	});
</script>

<svelte:head>
	<title>Erste World 2026 — Szakmai nap a Fidelity alapkezelővel</title>
	<meta
		name="description"
		content="Erste World 2026 — szakmai nap a Fidelity alapkezelővel. Az esemény fotógalériája."
	/>
	<meta property="og:image" content="/hero.jpg" />
</svelte:head>

<!-- HERO -->
<section
	class="relative right-1/2 left-1/2 isolate -mr-[50vw] -ml-[50vw] w-screen overflow-hidden"
	style="height: min(100svh, 900px); min-height: 600px;"
	aria-label="Erste World 2026"
>
	<img
		src="/hero.jpg"
		alt=""
		class="absolute inset-0 h-full w-full object-cover"
		decoding="async"
		loading="eager"
		fetchpriority="high"
	/>
	<!-- Left-anchored gradient for text legibility over the brighter waves on the left side -->
	<div
		class="absolute inset-0 bg-gradient-to-r from-black/60 via-black/25 to-transparent"
		aria-hidden="true"
	></div>
	<div
		class="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent"
		aria-hidden="true"
	></div>

	<div class="relative mx-auto flex h-full max-w-screen-2xl flex-col px-6 py-10 md:px-12 md:py-16">
		<!-- Headline block — top-left -->
		<div class="max-w-4xl">
			<h1
				class="text-5xl leading-[0.95] font-bold tracking-tight text-white sm:text-7xl md:text-8xl lg:text-9xl"
			>
				ERSTE<br />WORLD
			</h1>
			<p
				class="mt-6 max-w-[28ch] text-xl font-medium text-white/95 sm:text-2xl md:mt-8 md:text-3xl md:leading-snug"
			>
				Szakmai nap<br class="hidden sm:inline" />
				a Fidelity alapkezelővel
			</p>
		</div>

		<!-- Bottom row: date badge (left) + Fidelity logo (right) -->
		<div class="mt-auto flex flex-wrap items-end justify-between gap-6 pt-12">
			<span
				class="inline-flex items-center bg-[#B72A1D] px-5 py-2.5 font-mono text-xl tracking-[0.15em] text-white shadow-md sm:text-2xl md:text-3xl"
			>
				2026 05 05
			</span>
			<a href="/" aria-label="Fidelity" class="inline-flex shrink-0 items-center">
				<img
					src="/logo.png"
					alt="Fidelity International"
					class="h-10 w-auto drop-shadow-lg sm:h-12 md:h-16"
					decoding="async"
				/>
			</a>
		</div>
	</div>

	{#if hasGallery}
		<button
			type="button"
			onclick={scrollToGallery}
			aria-label="Görgetés a galériához"
			class="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/10 p-2 text-white/90 backdrop-blur transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
		>
			<ChevronDownIcon class="size-6 animate-bounce" />
		</button>
	{/if}
</section>

<!-- GALLERY -->
{#if hasGallery}
	<section id="gallery" class="mx-auto my-10 max-w-screen-2xl" bind:this={gallerySection}>
		<h2 class="sr-only">Galéria</h2>
		{#if pageItems.length}
			<div class="grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
				{#each pageItems as item, pageIndex (item.image)}
					<div>
						<GalleryTile {item} {sizes} on:open={() => openLightbox(pageOffset + pageIndex)} />
						<div class="mt-2 flex items-center gap-2">
							<Button
								class="gap-2 rounded-full bg-[#015A90] px-3 py-2 text-xs text-white shadow-sm hover:brightness-95 md:text-sm"
								onclick={() => download(item)}
								aria-label="Kép letöltése"
							>
								<DownloadIcon class="size-4" />
								<span class="hidden sm:inline">Letöltés</span>
							</Button>
							<Button
								class="gap-2 rounded-full bg-[#015A90] px-3 py-2 text-xs text-white shadow-sm hover:brightness-95 md:text-sm"
								onclick={() => share(item)}
								aria-label="Kép megosztása"
							>
								<ShareIcon class="size-4" />
								<span class="hidden sm:inline">Megosztás</span>
							</Button>
						</div>
					</div>
				{/each}
			</div>
			<div
				class="mt-10 mb-12 flex w-full flex-col items-center gap-4 rounded-2xl border border-border/60 bg-card/80 p-5 shadow-sm backdrop-blur md:flex-row md:justify-between md:gap-6"
			>
				<p
					class="w-full text-center text-sm text-muted-foreground md:w-auto md:text-left md:text-base"
				>
					<span class="font-medium text-foreground">{pageRangeStart}–{pageRangeEnd}</span>
					<span class="mx-1 text-muted-foreground">/</span>
					<span class="text-muted-foreground">{totalItems} kép</span>
				</p>
				{#if pageCount > 1}
					<Pagination
						count={totalItems}
						perPage={PAGE_SIZE}
						bind:page={currentPage}
						class="w-full md:mx-0 md:w-auto md:justify-end"
					>
						{#snippet child({ pages, currentPage: paginationPage })}
							<PaginationContent class="flex-wrap justify-center gap-2 sm:gap-2.5">
								<PaginationItem>
									<PaginationPrevButton />
								</PaginationItem>
								{#each pages as page (page.key)}
									<PaginationItem>
										{#if page.type === 'page'}
											<PaginationLink {page} isActive={page.value === paginationPage} />
										{:else if page.type === 'ellipsis'}
											<PaginationEllipsis />
										{/if}
									</PaginationItem>
								{/each}
								<PaginationItem>
									<PaginationNextButton />
								</PaginationItem>
							</PaginationContent>
						{/snippet}
					</Pagination>
				{/if}
			</div>
		{/if}
	</section>
{:else}
	<section class="mx-auto my-20 max-w-2xl px-6 text-center">
		<p class="text-lg text-muted-foreground md:text-xl">Hamarosan érkeznek a fotók.</p>
	</section>
{/if}

<div class="h-12"></div>

<Dialog bind:open={lightboxOpen}>
	{#if data.gallery?.[activeIndex]}
		<DialogContent
			aria-labelledby="lightbox-title"
			class="h-[85vh] w-[95vw] border-0 bg-transparent p-0 shadow-none sm:max-w-5xl md:max-w-6xl"
		>
			<h3 id="lightbox-title" class="sr-only">{data.gallery[activeIndex].alt ?? 'Fotó'}</h3>
			<img
				src={buildAssetUrl(data.gallery[activeIndex].image, {
					width: 1200,
					format: 'webp',
					quality: 85
				})}
				srcset={buildSrcSet(data.gallery[activeIndex].image, [768, 1024, 1600, 2000])}
				sizes="(max-width: 1024px) 90vw, 1200px"
				alt={data.gallery[activeIndex].alt ?? 'Galéria kép'}
				class="h-full max-h-full w-full max-w-full rounded-md object-contain"
				decoding="async"
			/>
		</DialogContent>
	{/if}
</Dialog>
