<script lang="ts">
	import { base } from '$app/paths';
	import { sortedNewsPosts, formatNewsDate } from '$lib/news/releases';
</script>

<svelte:head>
	<title>News | Halley</title><meta
		name="description"
		content="Release notes and development news from Halley, newest first."
	/>
</svelte:head>
<main class="wrap">
	<h1>News</h1>
	{#each sortedNewsPosts as post, i}
		<a href="{base}/news/{post.slug}/">
			<time datetime={post.date || undefined}>{formatNewsDate(post.date)}</time>
			<div>
				<h2>{post.title}</h2>
				{#if i === 0 || post.slug === 'v0-10-0'}<p>{post.summary}</p>{/if}
			</div>
			<span>↗</span>
		</a>
	{/each}
</main>

<style>
	main {
		padding-block: clamp(2rem, 8vh, 7rem) 7rem;
		max-width: 990px;
	}
	h1 {
		margin-bottom: 3rem;
	}
	a {
		display: grid;
		grid-template-columns: 11rem 1fr auto;
		gap: 1rem;
		border-top: 1px solid var(--border-1);
		padding: 1.75rem 0;
		align-items: baseline;
	}
	time {
		color: var(--text-3);
		font-size: var(--small);
		font-variant-numeric: tabular-nums;
	}
	h2 {
		font-size: clamp(1.55rem, 2.5vw, 2.3rem);
	}
	p {
		max-width: 36em;
		margin-top: 0.85rem;
	}
	span,
	a:first-of-type time {
		color: var(--accent);
	}
	@media (max-width: 760px) {
		a {
			grid-template-columns: 1fr auto;
			gap: 0.6rem;
		}
		time {
			grid-column: 1/-1;
		}
	}
</style>
