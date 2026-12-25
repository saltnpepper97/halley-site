<script lang="ts">
	import { base } from '$app/paths';
	import { page } from '$app/state';
	import { onMount, type Snippet } from 'svelte';
	import { groups } from './guide.json';
	import Search from './Search.svelte';
	import { wikiVersions } from './versions';
	import './guide.css';
	let {
		title,
		description,
		topic = '',
		version = wikiVersions[0].value,
		headings = [],
		children,
	}: {
		title: string;
		description: string;
		topic?: string;
		version?: string;
		headings?: { id: string; text: string }[];
		children?: Snippet;
	} = $props();
	const root = base + '/wiki/';
	let archive = $derived(version !== wikiVersions[0].value);
	let home = $derived(!topic && !archive);
	let active = $state(''),
		open = $state(false),
		rail = $state<HTMLElement>(),
		article: HTMLElement,
		ready = $state(false);
	function versionURL(v: string) {
		return root + (v === wikiVersions[0].value ? '' : 'archive/' + v + '/');
	}
	onMount(() => {
		ready = true;
		const v = page.url.searchParams.get('version');
		if (v && wikiVersions.slice(1).some((i) => i.value === v))
			location.replace(versionURL(v) + (page.url.pathname.endsWith('/ipc/') ? '#ipc' : ''));
	});
	$effect(() => {
		topic;
		version;
		open = false;
		const list = Array.from(article.querySelectorAll(archive ? 'h2' : 'h2,h3,h4,h5,h6'));
		function follow() {
			active = list.filter((el) => el.getBoundingClientRect().top < 115).at(-1)?.id ?? '';
		}
		follow();
		window.addEventListener('scroll', follow, { passive: true });
		const buttons = Array.from(article.querySelectorAll('pre')).map((pre) => {
			const btn = document.createElement('button');
			btn.textContent = 'Copy';
			btn.onclick = async () => {
				try {
					await navigator.clipboard.writeText(pre.textContent ?? '');
					btn.textContent = 'Copied';
				} catch {
					window.getSelection()?.selectAllChildren(pre);
					btn.textContent = 'Selected';
				}
				setTimeout(() => (btn.textContent = 'Copy'), 1800);
			};
			pre.before(btn);
			return btn;
		});
		return () => {
			window.removeEventListener('scroll', follow);
			buttons.forEach((b) => b.remove());
		};
	});
	$effect(() => {
		active;
		open;
		topic;
		if (!rail) return;
		const item =
			rail.querySelector<HTMLElement>('[aria-current="location"]') ??
			rail.querySelector<HTMLElement>('[aria-current="page"]');
		if (item) {
			const dy = item.getBoundingClientRect().top - rail.getBoundingClientRect().top;
			if (dy < 80 || dy > rail.clientHeight - 60) rail.scrollTop += dy - rail.clientHeight * 0.35;
		}
	});
</script>

<svelte:head>
	<title>{title} | Halley{home || archive ? '' : ' wiki'}</title><meta
		name="description"
		content={description}
	/>
</svelte:head>
<main class="manual wrap" class:home>
	{#snippet versions()}
		<details class="versions">
			<summary>{version}</summary>
			<div>
				{#each wikiVersions as v}<a href={versionURL(v.value)}>{v.label}</a>{/each}
			</div>
		</details>
	{/snippet}
	{#snippet contents()}
		{#each headings as h}<a
				class="sub"
				aria-current={h.id === active ? 'location' : undefined}
				href={'#' + h.id}
				onclick={() => (open = false)}
			>
				{h.text}
			</a>{/each}
	{/snippet}
	{#if !home}
		<aside class:open class:ready>
			<button class="menu" aria-expanded={open} onclick={() => (open = !open)}>
				{open ? 'Close' : 'Contents'}　{open ? '−' : '+'}<span>{title}</span>
			</button>
			<nav bind:this={rail} aria-label="Wiki">
				<div class="line"><a href={root}>Wiki</a>{@render versions()}</div>
				{#if archive}{@render contents()}{:else}
					{#each Object.entries(groups) as [name, links]}
						<strong>{name}</strong>
						{#each Object.entries(links) as [slug, label]}
							<a href={root + slug + '/'} aria-current={topic === slug ? 'page' : undefined}>{label}</a>
							{#if topic === slug}{@render contents()}{/if}
						{/each}{/each}
					{#if !Object.values(groups).some((g) => Object.hasOwn(g, topic))}<strong>
							{title}
						</strong>{@render contents()}{/if}
				{/if}
			</nav>
		</aside>
	{/if}
	<div class="reading">
		{#if home}<div class="line">
				<h1 id="top"><a href="#top">{title}</a></h1>
				{@render versions()}
			</div>{/if}
		{#if !archive && ready}<Search />{/if}
		<article bind:this={article}>
			{#if home}
				<div class="jump">
					{#each Object.keys(groups) as name, i}<a href={'#group-' + i}>{name} ↓</a>{/each}
				</div>
				<div class="topics">
					{#each Object.entries(groups) as [name, links], i}
						<section>
							<h2 id={'group-' + i}><a href={'#group-' + i}>{name}</a></h2>
							{#each Object.entries(links) as [slug, label]}<a href={root + slug + '/'}>
									{label}{#if slug === 'decay'}
										<small>Optional</small>{/if}
								</a>{/each}
						</section>
					{/each}
				</div>
			{:else}
				<h1 id="top"><a href="#top">{title}</a></h1>
				{@render children?.()}
			{/if}
		</article>
	</div>
</main>
