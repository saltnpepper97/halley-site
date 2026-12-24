<script lang="ts">
	import { base } from '$app/paths';
	import Name from './Name.svelte';
	import { SunIcon, MoonIcon, GithubLogoIcon } from 'phosphor-svelte';
	import { onMount } from 'svelte';
	let light = $state(false);
	onMount(() => {
		light = document.documentElement.dataset.theme === 'light';
	});
	function toggle() {
		light = !light;
		const value = light ? 'light' : 'dark';
		document.documentElement.dataset.theme = value;
		try {
			localStorage.setItem('halley-theme', value);
		} catch {}
	}
</script>

<header class="wrap">
	<a class="brand" href="{base}/"><Name /></a>
	<nav>
		{#each ['Wiki', 'News', 'Backstory', 'Support'] as label}
			<a href="{base}/{label.toLowerCase()}/">{label}</a>
		{/each}
	</nav>
	<a href="https://github.com/saltnpepper97/halley" aria-label="GitHub">
		<GithubLogoIcon weight="fill" size={22} />
	</a>
	<button onclick={toggle} aria-label="Use {light ? 'dark' : 'light'} theme">
		{#if light}<MoonIcon size={21} />{:else}<SunIcon size={22} />{/if}
	</button>
</header>

<style>
	header,
	nav,
	a,
	button {
		display: flex;
		align-items: center;
	}
	header {
		height: var(--header-height);
		gap: 1rem;
		font-size: var(--small);
		position: relative;
		z-index: 3;
	}
	nav {
		gap: clamp(1rem, 2.6vw, 3rem);
		margin-right: 1.6rem;
		color: var(--text-2);
	}
	.brand {
		font: 480 1.8rem/1 var(--font-display);
		letter-spacing: -0.03em;
		margin-right: auto;
	}
	button {
		padding: 6px;
	}
	@media (max-width: 960px) {
		header {
			flex-wrap: wrap;
			align-content: center;
			gap: 0.9rem;
		}
		nav {
			order: 1;
			gap: 0.35rem;
			font-size: min(0.875rem, 4.6vw);
			width: 100%;
			margin: 0;
			justify-content: space-between;
		}
	}
</style>
