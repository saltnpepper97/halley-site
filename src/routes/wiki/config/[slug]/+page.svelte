<script lang="ts">
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { defaultWikiVersion, wikiVersionFromSearch } from '$lib/wiki/versions';
	let { data } = $props();
	let target = $derived(
		base +
			'/wiki/' +
			(data.slug === 'keybinds' ? 'keybinds/' : data.exists ? 'config/#' + data.slug : 'upgrade/'),
	);
	onMount(() => {
		const v = wikiVersionFromSearch(page.url.searchParams);
		if (v.status === 'archived') location.replace(base + '/wiki/archive/' + v.value + '/#' + data.slug);
		else if (data.exists) location.replace(target);
	});
</script>

<svelte:head>
	<title>{data.slug} | Halley wiki</title><meta
		name="description"
		content="Find this setting in the current or archived Halley configuration reference."
	/>
</svelte:head>
<main class="wrap">
	<h1>{data.slug}</h1>
	<p>{data.exists ? 'This section has moved.' : `This section is unavailable in ${defaultWikiVersion.label}.`}</p>
	<a href={target}>{data.exists ? 'Current reference' : 'Moving from 0.9'} →</a>
	<a href="{base}/wiki/archive/0.9.2/">0.9.2 archive →</a>
</main>

<style>
	main {
		padding-block: 15vh;
		min-height: 70vh;
	}
	h1 {
		overflow-wrap: anywhere;
	}
	a {
		display: block;
		color: var(--accent);
		margin-top: 1rem;
	}
</style>
