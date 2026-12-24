<script lang="ts">
	import Guide from '$lib/wiki/Guide.svelte';
	import { base } from '$app/paths';
	let { data } = $props();
</script>

<Guide topic={data.topic} {...data.article}>
	{@html data.article.html.replaceAll('href="WIKI/', 'href="' + base + '/wiki/')}
</Guide>
