<script lang="ts">
	import '../app.css';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href="/favicon.ico" />
</svelte:head>

<div class="min-h-screen bg-gradient-to-b from-background via-background to-background">
	<div class="mx-auto max-w-screen-2xl px-4 md:px-6">
		{@render children?.()}
	</div>
	<div
		class="[background:radial-gradient(40rem_20rem_at_50%_-2rem,theme(colors.primary/8%),transparent)] pointer-events-none fixed inset-0 -z-10"
	></div>
</div>
