<script lang="ts">
	import Guide from '$lib/wiki/Guide.svelte';
	import VideoPlayer from '$lib/components/VideoPlayer.svelte';
	import { films } from '$lib/wiki/films';
	import { base } from '$app/paths';
	let { data } = $props();
	const html = $derived(data.article.html.replaceAll('href="WIKI/', 'href="' + base + '/wiki/'));
	const split = $derived(html.indexOf('</p>') + 4);
</script>

<Guide topic={data.topic} {...data.article}>
	{#if films[data.topic]}
		{@html html.slice(0, split)}
		{#key data.topic}<VideoPlayer topic={data.topic} {...films[data.topic]} />{/key}
		{@html html.slice(split)}
	{:else}
		{@html html}
	{/if}
</Guide>
