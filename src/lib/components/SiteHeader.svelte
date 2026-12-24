<script lang="ts">
	import { base } from '$app/paths';
	import Name from './Name.svelte';
	import { SunIcon, MoonIcon, GithubLogoIcon } from 'phosphor-svelte';
	import { onMount } from 'svelte';
	import { direction } from '../sky/navigation';
	let hidden = $state(false),
		away = $state(false);
	let light = $state(false);
	onMount(() => {
		const update = direction();
		function scroll() {
			hidden = update(scrollY);
			away = scrollY > 6;
		}
		scroll();
		window.addEventListener('scroll', scroll, { passive: true });
		light = document.documentElement.dataset.theme === 'light';
		return () => window.removeEventListener('scroll', scroll);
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

<header class:hidden class:away>
	<div class="wrap">
		<a class="brand" aria-label="Halley" href="{base}/"><Name /></a>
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
	</div>
</header>

<style>
	header {
		position: sticky;
		top: 0;
		z-index: 20;
		transition: transform 0.24s cubic-bezier(0.22, 0.8, 0.26, 1);
	}
	header.away {
		background: var(--bg-1);
		box-shadow: 0 1px var(--border-1);
	}
	header.hidden:not(:focus-within) {
		transform: translateY(calc(-100% - 2px));
	}
	:global(body:has(.find:focus-within, .manual aside.open, .versions[open])) header.hidden {
		transform: none;
	}
	@media (prefers-reduced-motion: reduce) {
		header.hidden:not(:focus-within) {
			transform: none;
		}
	}

	div,
	nav,
	a,
	button {
		display: flex;
		align-items: center;
	}
	div {
		height: var(--header-height);
		gap: 1rem;
		font-size: var(--small);
	}
	nav {
		gap: clamp(1rem, 2.6vw, 3rem);
		margin-right: 1.6rem;
		color: var(--text-2);
	}
	.brand {
		font: 480 1.8rem/1 var(--font-display);
		letter-spacing: 0.012em;
		margin-right: auto;
	}
	button {
		padding: 6px;
	}
	@media (max-width: 960px) {
		div {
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
	@media (any-pointer: coarse) {
		a,
		button {
			min-height: 44px;
		}
		div {
			row-gap: 0;
		}
	}
</style>
