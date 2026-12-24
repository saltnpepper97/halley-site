<script lang="ts">
	import { base } from '$app/paths';
	import { MagnifyingGlassIcon } from 'phosphor-svelte';
	import { onMount } from 'svelte';
	import index from './index.json';
	let query = $state(''),
		selected = $state(0),
		input: HTMLInputElement;
	const normalize = (s: string) => s.toLowerCase().replaceAll('super+', 'mod+').replaceAll(' ', '');
	let results = $derived.by(() => {
		const q = normalize(query);
		const score = (r: string[]) => {
			const label = normalize(r[1]);
			return label === q
				? 4
				: label.startsWith(q)
					? 3
					: label.includes(q)
						? 2
						: label.endsWith('·keys')
							? 1
							: 0;
		};
		return index.filter((r) => normalize(r[1] + r[2]).includes(q)).sort((a, b) => score(b) - score(a));
	});
	function key(e: KeyboardEvent) {
		if (e.key === 'Escape') query = '';
		if (!query.trim() || !results.length) return;
		if (e.key === 'Enter') {
			document.getElementById('match-' + selected)?.click();
		}
		if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
			e.preventDefault();
			selected = (selected + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
			document.getElementById('match-' + selected)?.scrollIntoView({ block: 'nearest' });
		}
	}
	onMount(() => {
		function shortcut(e: KeyboardEvent) {
			if (e.key === '/' && document.activeElement !== input) {
				e.preventDefault();
				input.focus();
			}
		}
		window.addEventListener('keydown', shortcut);
		return () => window.removeEventListener('keydown', shortcut);
	});
</script>

<div
	class="find"
	onfocusout={(e) => {
		if (!e.currentTarget.contains(e.relatedTarget as Node)) query = '';
	}}
>
	<label>
		<MagnifyingGlassIcon size={21} /><input
			bind:this={input}
			type="search"
			placeholder="Search guides, settings and keys"
			aria-label="Search the wiki"
			bind:value={query}
			oninput={() => (selected = 0)}
			onkeydown={key}
		/><kbd>/</kbd>
	</label>
	{#if query.trim()}<div class="results">
			{#each results as r, i}<a
					id={'match-' + i}
					class:chosen={selected === i}
					href={base + '/wiki/' + r[0]}
					onclick={() => (query = '')}
				>
					{r[1]}
				</a>{:else}<p>No matches. Try a setting or a key.</p>{/each}
		</div>{/if}
</div>

<style>
	.find {
		position: relative;
		z-index: 5;
	}
	label {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		background: var(--surface);
		border: 1px solid var(--border-1);
		border-radius: var(--radius-md);
		padding: 0.85rem 1rem;
		color: var(--text-2);
	}
	label:focus-within {
		border-color: var(--accent);
	}
	input {
		background: none;
		border: none;
		min-width: 0;
		width: 100%;
		outline: none;
	}
	input::placeholder {
		color: var(--text-3);
	}
	.results {
		position: absolute;
		top: 100%;
		width: 100%;
		max-height: 50svh;
		overflow: auto;
		background: var(--surface);
		box-shadow: var(--shadow-1);
		border: 1px solid var(--border-1);
	}
	a,
	p {
		display: block;
		padding: 0.7rem 1rem;
	}
	.chosen {
		background: var(--raised);
		color: var(--accent);
	}
	@media (max-width: 480px) {
		kbd {
			display: none;
		}
		label {
			font-size: 0.875rem;
			padding: 0.75rem;
		}
	}
</style>
