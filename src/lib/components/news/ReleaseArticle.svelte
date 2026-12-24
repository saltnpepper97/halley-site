<script lang="ts">
	import { base } from '$app/paths';
	import { formatNewsDate, type NewsPost } from '$lib/news/releases';
	let { post }: { post: NewsPost } = $props();
</script>

<article>
	<time datetime={post.date || undefined}>
		{formatNewsDate(post.date)}{post.kind === 'preview' ? ' · Preview' : ''}
	</time>
	<h1>{post.title}</h1>
	<p class="intro">{post.summary}</p>
	{#each post.intro as line}<p>{line}</p>{/each}
	{#if post.slug === 'v0-10-0'}
		<p>
			If you’re upgrading, keep your config. Halley leaves your keys alone, so you’ll need to <a
				href="{base}/wiki/upgrade/"
			>
				add the new bindings
			</a>
			before those shortcuts work. Run <code>halleyctl config verify</code> to find settings you can remove.
		</p>
	{/if}
	{#each post.featureSections ?? [{ title: '', features: post.features ?? [], intro: '' }] as group}
		{#if group.title}<h2>{group.title}</h2>{/if}
		{#if group.intro}<p>{group.intro}</p>{/if}
		{#each group.features as f}
			<p><strong>{f.title}.</strong> {f.description}</p>
			{#if f.credit}<p>
					Contributed by <a href={f.credit.url}>@{f.credit.name}</a> ·
					<a href={f.credit.pullRequest}>Pull request</a>
				</p>{/if}
		{/each}{/each}
	{#each post.notes as note}<p>{note}</p>{/each}
	{#if post.install}
		<details>
			<summary>Installation instructions for {post.version}</summary>
			<pre>{[
					post.install.cargo,
					...(post.install.aur ?? []),
					...(post.install.aurDev ?? []),
					post.install.source,
				]
					.filter(Boolean)
					.join('\n\n')}</pre>
		</details>
	{/if}
	{#each post.thanks as line}<p>{line}</p>{/each}
	{#if post.releaseUrl}<p>
			<a href={post.releaseUrl}>{post.slug === 'v0-10-0' ? 'Full changelog' : 'Release on GitHub'} ↗</a>
		</p>{/if}
</article>

<style>
	article {
		max-width: 44rem;
		margin: 2.5rem auto 6rem;
		line-height: 1.75;
		font-size: 1.08rem;
		overflow-wrap: anywhere;
	}
	time {
		color: var(--text-3);
		font-size: var(--small);
	}
	h1 {
		font-size: clamp(2.65rem, 5.5vw, 5rem);
		margin: 1rem 0 1.75rem;
	}
	h2 {
		font-size: 2rem;
		margin: 2.4rem 0 1.25rem;
	}
	.intro {
		font-size: var(--lead);
		color: var(--text-1);
	}
	p,
	details {
		margin: 1.3rem 0;
	}
	strong {
		font-weight: 550;
		color: var(--text-1);
	}
	a,
	summary {
		color: var(--accent);
		cursor: pointer;
	}
	pre {
		overflow: auto;
		font-size: 0.85rem;
		padding: 1rem;
		background: var(--surface);
	}
</style>
