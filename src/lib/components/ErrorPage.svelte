<script lang="ts">
	let { status = 404, message = '' }: { status?: number; message?: string } = $props();
	import { base } from '$app/paths';
</script>

<svelte:head><meta name="description" content="This page is unavailable. Return to Halley."/><title>{status} | Halley</title></svelte:head>
<main class="wrap">
	<h1>{status}</h1>
	<p>{status === 404 ? 'We couldn’t find this page.' : message}</p>
	<a href="{base}/">Return to Halley ↑</a>
</main>

<style>
	main {
		padding-block: 20vh;
		min-height: 75vh;
	}
	p {
		margin-block: 1rem;
	}
	a {
		color: var(--accent);
	}
</style>
