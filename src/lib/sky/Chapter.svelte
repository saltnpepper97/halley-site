<script lang="ts">
	import { devicePixelRatio } from 'svelte/reactivity/window';
	import { base } from '$app/paths';
	import { CursorIcon, MagnifyingGlassIcon } from 'phosphor-svelte';
	import Window from './Window.svelte';
	import { progress } from './progress.svelte';
	import type { Scene } from './motion';
	let {
		id,
		title,
		copy,
		play,
		still = 0.6,
		length = 145,
	}: {
		id: string;
		title: string;
		copy: string;
		play: (t: number) => Scene;
		still?: number;
		length?: number;
	} = $props();
	let root: HTMLElement;
	const time = progress(
		() => root,
		() => still,
	);
	let scene = $derived(play(time()));
	const stillKeys: Record<string, string> = { tiling: 'Mod G', pins: 'Mod P', carry: 'Mod C' };
</script>

<section
	class="chapter"
	bind:this={root}
	{id}
	style:--pixel={1 / (devicePixelRatio.current ?? 1) + 'px'}
	style:--played={32 + time() * 21 + '%'}
	style:--travel={length + 'svh'}
>
	<div class="page wrap">
		<div class="copy">
			<h2>
				<a href={base + '/wiki/' + (id === 'config' ? 'configuration' : id) + '/'}>
					{title}<span aria-hidden="true"> ↗</span>
				</a>
			</h2>
			<p>{copy}</p>
			{#if stillKeys[id]}<div class="keys resting">
					{#each stillKeys[id].split(' ') as key}<kbd>{key}</kbd>{/each}
				</div>{/if}
			<div
				class:playing={stillKeys[id]}
				class="keys"
				class:action={['config', 'decay'].includes(id) || scene.keys === 'Drag'}
			>
				{#each scene.keys.split(' ') as key}<kbd>{key}</kbd>{/each}
			</div>
		</div>
		{#if id === 'workspaces'}<div class="second stage" aria-hidden="true">
				<div class="plane edge">
					<Window pane={{ app: 'photo', box: { x: 260, y: 140, w: 1390, h: 1160 } }} /><Window
						pane={{ app: 'music', box: { x: 1290, y: 750, w: 1120, h: 550 } }}
					/>
				</div>
			</div>{/if}
		<div class="stage" aria-hidden="true">
			<div
				class="plane"
				class:edge={['tiling', 'pins', 'workspaces', 'carry', 'browse', 'config'].includes(id)}
				aria-hidden="true"
			>
				{#if scene.drawer}<div class="drawer" style:opacity={scene.drawer}></div>{/if}
				{#if scene.pointer}<div
						class="pointer"
						style:transform="translate({scene.pointer * 8}cqw,-{scene.pointer * 4}cqw)"
					>
						<CursorIcon weight="fill" size="4cqw" />
					</div>{/if}
				{#if scene.dim}
					<div class="dim" style:opacity={scene.dim}></div>
					<div
						class="search"
						style:opacity={scene.dim}
						style:transform="translateX(-50%) scale({scene.query ? 1.06 : 1})"
					>
						<MagnifyingGlassIcon />{scene.query || 'Search'}<span>{scene.count}</span>
					</div>
					<div class="hint" style:opacity={scene.dim}>Enter　Bring here　　 Esc　Close</div>
				{/if}
				{#each scene.panes as pane (pane.app)}
					<Window {pane} dim={pane.app === 'editor' ? scene.dim : undefined} />
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	h2 a {
		position: relative;
	}
	h2 a span {
		position: absolute;
		font: var(--small) var(--font-body);
		color: var(--accent);
		margin-left: 0.22em;
		top: 0.35em;
	}
	.page {
		width: min(90%, 1960px);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 4%;
		padding-block: clamp(2.5rem, 6svh, 6rem);
	}
	.copy {
		width: 31%;
	}
	h2 {
		font-size: var(--heading);
	}
	p {
		font-size: var(--lead);
		margin: 1rem 0 1.6rem;
		line-height: 1.6;
		max-width: 36em;
	}
	.keys {
		display: flex;
		gap: 0.4em;
		min-height: 2rem;
	}
	kbd {
		display: grid;
		place-items: center;
		font-size: var(--small);
		padding: 0.2em 0.65em;
		min-width: 2rem;
		border: 1px solid var(--border-1);
		border-radius: var(--radius-sm);
		box-shadow: 0 2px var(--border-1);
		background: var(--surface);
	}
	section:not(:global(.animated)) .playing,
	section:global(.animated) .resting {
		display: none;
	}
	kbd:last-child {
		color: var(--accent);
	}
	.action kbd {
		background: none;
		border: 0;
		box-shadow: none;
		padding: 0;
		color: var(--text-2);
	}

	@media (max-width: 560px) {
		#browse .hint {
			bottom: 3%;
		}
		#browse .search {
			top: 3%;
		}
	}

	.stage {
		width: 65%;
		aspect-ratio: 16/9;
		position: relative;
	}
	.plane {
		position: absolute;
		inset: 0;
		container-type: inline-size;
		isolation: isolate;
		overflow: clip;
		overflow-clip-margin: 0px;
	}
	.edge {
		outline: 1px solid var(--text-3);
		overflow-clip-margin: 0;
	}
	@media (max-width: 1000px), (max-aspect-ratio: 6/5) {
		.page {
			flex-direction: column;
			justify-content: center;
			gap: 7svh;
		}
		.copy,
		.stage {
			width: 100%;
		}
		.copy {
			max-width: 38rem;
		}
	}
	@media (prefers-reduced-motion: no-preference) and (min-height: 530px) {
		:global(html[data-theme]) section {
			height: auto;
		}
		.page {
			position: sticky;
			top: var(--offset, 0px);
		}
	}

	.drawer {
		position: absolute;
		right: 0;
		top: 25%;
		width: 11.25%;
		height: 50%;
		border: 1px solid var(--text-3);
		z-index: 2;
		background: var(--raised);
		border-radius: var(--radius-md) 0 0 var(--radius-md);
		box-shadow: var(--shadow-1);
	}
	.drawer:after {
		content: '';
		position: absolute;
		right: 0;
		width: 2px;
		top: 42%;
		height: 16%;
		background: var(--text-3);
	}
	.pointer {
		position: absolute;
		left: 35%;
		top: 60%;
		z-index: 5;
		filter: drop-shadow(0 2px 2px var(--shadow));
	}
	.dim {
		position: absolute;
		inset: 0;
		background: var(--veil);
		z-index: 2;
	}
	.search,
	.hint {
		position: absolute;
		z-index: 5;
		top: 7%;
		left: 50%;
		transform: translateX(-50%);
		font-size: max(11px, 2.1cqw);
		border-radius: var(--radius-md);
		background: var(--raised);
		padding: 0.4em 0.8em;
		display: flex;
		align-items: center;
		gap: 0.5em;
		box-shadow: var(--shadow-1);
		border: 1px solid var(--border-1);
	}
	.search {
		width: max(24%, 9em);
	}
	.search span {
		margin-left: auto;
		color: var(--text-3);
	}
	.hint {
		top: auto;
		bottom: 6%;
		font-size: max(9px, 1.65cqw);
		white-space: nowrap;
	}

	#field .stage :global(.source) {
		font-size: min(3.65cqw, 4.4cqh);
	}
	#field .plane {
		overflow: visible;
	}
	@media (prefers-reduced-motion: no-preference) and (min-height: 530px) {
		:global(html[data-theme]) section:after {
			content: '';
			display: block;
			height: calc(var(--travel) * 0.8);
		}
	}
	.stage {
		max-width: 144svh;
	}
	#carry .page,
	#config .page {
		flex-direction: row-reverse;
	}
	#carry .stage,
	#config .stage {
		width: 68%;
	}
	#carry .copy,
	#config .copy {
		width: 28%;
	}
	#decay .plane {
		overflow: visible;
	}
	#workspaces .page,
	#browse .page,
	#field .page,
	#decay .page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		gap: clamp(1.6rem, 3.5svh, 3rem);
	}
	#workspaces .page {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	#workspaces .second {
		order: 2;
	}
	#workspaces .stage {
		width: 100%;
		max-width: 112svh;
	}
	:is(#field, #decay) .stage {
		grid-row: 1;
	}
	:is(#browse, #field, #decay) .stage {
		width: min(100%, 128svh);
	}
	:is(#workspaces, #browse, #field, #decay) .copy {
		grid-column: 1/-1;
		width: 100%;
		display: grid;
		align-items: center;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: 3vw;
	}
	:is(#workspaces, #browse, #field, #decay) p {
		margin: 0;
		justify-self: center;
		max-width: 38em;
	}
	.keys {
		flex-wrap: wrap;
	}
	#browse .keys {
		min-width: 10em;
		justify-content: end;
	}
	#workspaces h2 {
		font-size: min(5vw, 5.5rem);
	}
	.copy {
		min-width: 0;
	}
	h2 {
		font-size: min(5.5vw, 6rem);

		line-height: 1.16;
	}
	@media (max-width: 1050px), (max-aspect-ratio: 6/5) {
		section:is(#field, #workspaces, #tiling, #carry, #browse, #pins, #decay, #config).chapter .page {
			display: flex;
			flex-direction: column;
			gap: clamp(1.35rem, 3svh, 2rem);
		}
		section:is(#field, #workspaces, #tiling, #carry, #browse, #pins, #decay, #config).chapter .copy {
			display: block;
			width: 100%;
			max-width: 42rem;
		}
		section:is(#field, #workspaces, #tiling, #carry, #browse, #pins, #decay, #config).chapter h2 {
			font-size: clamp(2.25rem, 8vw, 4rem);
			max-width: 100%;
		}
		section:is(#field, #workspaces, #tiling, #carry, #browse, #pins, #decay, #config).chapter p {
			width: 100%;
			margin: 0.6rem 0 1rem;
		}
		section:is(#field, #workspaces, #tiling, #carry, #browse, #pins, #decay, #config).chapter .keys {
			justify-content: start;
		}
		section:is(#field, #workspaces, #tiling, #carry, #browse, #pins, #decay, #config).chapter .stage {
			width: 100%;
			max-width: 98svh;
		}
		section#workspaces.chapter .stage {
			max-width: min(92%, 44svh);
		}
	}
	@media (max-height: 720px) and (min-width: 1051px) {
		:is(#browse, #field, #decay) .stage {
			max-width: 112svh;
		}
		.page {
			padding-block: 4svh;
		}
	}

	@media (prefers-reduced-motion: no-preference) and (min-height: 530px) {
		.chapter:global(.animated) .page {
			translate: 0
				round(clamp(0px, calc(var(--nav-space) - var(--offset) - 3svh), var(--nav-space)), var(--pixel));
			transition: translate 0.24s ease;
		}
		.chapter:global(.animated) .plane {
			inset: calc(var(--distance, 0) * var(--depth, 0.1) * 50%);
		}
		.chapter:global(.animated) .stage {
			transform: translate(
				calc(var(--distance) * var(--cross, 0vw)),
				calc(var(--pass) * var(--rise, 5svh))
			);
		}
		.chapter:global(.animated) .copy {
			transform: translateY(calc(var(--pass) * -4svh));
		}
		#field {
			--depth: 0.22;
			--rise: 9svh;
		}
		#workspaces {
			--rise: -2.5svh;
			--cross: -8vw;
			--depth: 0.065;
		}
		#workspaces .second {
			--cross: 8vw;
		}
		#tiling {
			--rise: 10svh;
			--depth: 0.16;
		}
		#carry {
			--cross: -12vw;
			--rise: 1svh;
		}
		#browse {
			--depth: 0.3;
			--rise: 2svh;
		}
		#pins {
			--cross: 7vw;
			--depth: 0;
		}
		#decay {
			--depth: 0.17;
			--rise: 6svh;
		}
		#config {
			--cross: -4vw;
			--rise: 8svh;
		}
	}
	/* In a column the keys and the screen share the vertical axis.
	   Keep their separation even when the wheel reverses at speed. */
	@media (max-width: 1050px), (max-aspect-ratio: 6/5) {
		.chapter .stage {
			--rise: -2.5svh;
		}
	}
</style>
