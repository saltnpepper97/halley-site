<script lang="ts">
	import { onMount } from 'svelte';
	import { base } from '$app/paths';
	import type { Pane } from './motion';
	import {
		PushPinIcon,
		GlobeIcon,
		MusicNotesIcon,
		ImageIcon,
		TerminalIcon,
		FileCodeIcon,
	} from 'phosphor-svelte';
	let { pane: p, dim = 0 }: { pane: Pane; dim?: number } = $props();
	let colours = $state<Record<string, string>>({});
	onMount(() => {
		if (p.app === 'config') {
			const styles = getComputedStyle(document.documentElement);
			for (const name of ['unfocused', 'copper', 'apricot'])
				colours[name] = styles.getPropertyValue('--' + name).trim();
		}
	});
	const moon = base + '/fullmoon.jpg';
	const code = [
		'input:',
		'  focus-mode "click"',
		'  keyboard:',
		'    layout "us"',
		'  end',
		'end',
		'',
		'cursor:',
		'  theme "default"',
		'  size 24',
		'end',
	];
	const icons = {
		web: GlobeIcon,
		term: TerminalIcon,
		photo: ImageIcon,
		music: MusicNotesIcon,
		editor: FileCodeIcon,
	};
	let Icon = $derived(icons[p.app as keyof typeof icons] ?? FileCodeIcon);
	let scale = $derived(p.scale ?? 1);
</script>

<div
	class="win"
	style:--elevation={p.elevation ?? 1}
	class:thumbnail={p.thumbnail === 1}
	class:flush={p.elevation === 0}
	style:opacity={1 - dim}
	class:focus={p.focus}
	style:--frame={p.focus ? 'var(--comet)' : p.tone ? 'var(--' + p.tone + ')' : undefined}
	class:custom={!!p.tone}
	class:lift={scale < 1 && !p.card}
	style:--x={p.box.x / 25.6 + 'cqw'}
	style:--y={p.box.y / 25.6 + 'cqw'}
	style:--w={p.box.w / 25.6 + 'cqw'}
	style:--h={p.box.h / 25.6 + 'cqw'}
	style:z-index={p.layer ?? 1}
	style:--round={(p.thumbnail === 1 ? 8 : (p.radius ?? 10) * scale) / 25.6 + 'cqw'}
>
	<div class="client" class:darkroom={p.app === 'web' || p.app === 'photo'}>
		{#if p.app === 'editor' || p.app === 'config'}
			<div class="top"><span>☰</span>halley.rune<span>⋯</span></div>
			<div class="source" class:large={p.app === 'config'}>
				{#each p.app === 'config' ? ['decorations:', '  border:', '    radius ' + p.radius, '    colour-unfocused "' + (colours[p.tone ?? ''] ?? 'auto') + '"', '  end', 'end', '', 'tiling:', '  gap ' + p.gap, 'end'] : code as line, i}
					<div>
						<small>{i + 1}</small>{#if line.endsWith(':')}<b>{line}</b>{:else if line.includes(' "')}
							{line.split('"')[0]}<em>
								"{line.split('"')[1]}"
							</em>{:else}{line}{/if}{#if i === 8 && p.app === 'config'}<i></i>{/if}
					</div>
				{/each}
			</div>
			<div class="status">NORMAL <span>UTF-8　 1:1</span></div>
		{:else if p.app === 'term'}
			<div class="top"><span>＋</span>~/Pictures<span>⋮</span></div>
			<div class="shell"><b>❯</b> ls<br />moon.png　 orion.tif<br /><b>❯</b> {p.typed ?? ''}<i></i></div>
		{:else if p.app === 'web'}
			<div class="top">‹　› <span class="address">⌕　science.nasa.gov/comets</span> ≡</div>
			<div class="article">
				<div class="tail"></div>
				<small>Solar System</small><strong>Comets</strong>
				<p>Ice and dust in orbit around the Sun</p>
			</div>
		{:else if p.app === 'music'}
			<div class="music">
				<div class="record"></div>
				<div>
					<strong>Moonrise</strong>June Lake
					<div class="track"></div>
					◀︎　　 Ⅱ　　 ▶︎
				</div>
			</div>
		{:else}
			<div class="top"><span>‹　›</span>moon.png<span>−　＋</span></div>
			<div class="picture"><img src={moon} alt="" /></div>
		{/if}
		{#if p.pin}<span class="pin"><PushPinIcon size="1.2em" weight="fill" /></span>{/if}
		{#if p.card}<div class="card" style:opacity={p.card}>
				<Icon size="22cqw" weight="duotone" />
			</div>{/if}
	</div>
	{#if p.title}<div class="caption">
			<b>{p.title.slice(0, p.highlight)}</b>{p.title.slice(p.highlight)}
		</div>{/if}
</div>

<style>
	.win {
		position: absolute;
		/* The scene supplies the final projected rectangle. Rasterize directly
		   at that size, snapping all four edges to the same device grid. */
		left: var(--x);
		top: var(--y);
		width: var(--w);
		height: var(--h);
		@supports (width: round(1px, 1px)) {
			left: calc(round(var(--x), var(--pixel)) + var(--align-x, 0px));
			top: calc(round(var(--y), var(--pixel)) + var(--align-y, 0px));
			width: round(var(--w), var(--pixel));
			height: round(var(--h), var(--pixel));
		}
		border-radius: var(--round);
		--stroke: 1px;
		box-shadow:
			0 0.15cqw 0.35cqw var(--cast),
			0 1.4cqw 3.4cqw var(--cast);
		--cast: color-mix(in srgb, var(--shadow) calc(100% * var(--elevation)), transparent);
		font-size: 1.6cqw;
	}
	.lift {
		box-shadow:
			0 calc(0.4cqw * var(--elevation)) var(--cast),
			0 0.75cqw 1cqw var(--cast),
			0 3cqw 5cqw var(--cast);
	}
	.thumbnail {
		--stroke: max(var(--pixel), 0.1171875cqw);
	}
	.win.flush {
		box-shadow: none;
	}
	.custom,
	.focus {
		--stroke: 2px;
	}

	.darkroom.client {
		background: var(--photo);
	}
	/* The client owns the only rounded clip. All surfaces run underneath
	   the border, including the picture and the title bar. */
	.client {
		width: 100%;
		height: 100%;
		border-radius: inherit;
		overflow: hidden;
		position: relative;
		background: var(--surface);
		container-type: size;
		display: flex;
		flex-direction: column;
	}
	.client:after {
		position: absolute;
		inset: 0;
		content: '';
		box-sizing: border-box;
		border: var(--stroke) solid var(--frame, var(--unfocused));
		border-radius: inherit;
		box-shadow: inset 0 1px var(--rim);
	}
	.top,
	.status {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 4%;
		background: var(--raised);
		color: var(--text-2);
		font: 500 min(3.6cqw, 7cqh)/2.45 var(--font-body);
		white-space: nowrap;
	}
	.source,
	.shell {
		font: min(4.3cqw, 8cqh)/1.55 var(--font-mono);
		padding: 5% 0;
		white-space: pre-wrap;
		overflow: hidden;
		flex: 1;
	}
	.large {
		font-size: min(4.15cqw, 5cqh);
	}
	.shell {
		padding: 5%;
		font-size: min(6.4cqw, 10cqh);
	}
	.source small {
		display: inline-block;
		width: 12%;
		margin-right: 5%;
		color: var(--text-3);
		text-align: right;
	}
	.status {
		justify-content: flex-start;
		gap: 2em;
		font: 3cqw/2 var(--font-mono);
	}
	b {
		color: var(--accent);
		font-weight: 500;
	}
	em {
		color: var(--text-2);
	}
	i {
		display: inline-block;
		background: var(--comet);
		width: 0.55em;
		height: 1.05em;
		vertical-align: middle;
	}
	.address {
		background: var(--surface);
		width: 72%;
		line-height: 1.8;
		border-radius: 2em;
		padding-inline: 4%;
		font-size: 0.85em;
	}
	.article,
	.picture {
		position: relative;
		flex: 1;
		min-height: 0;
		background: var(--photo);
		color: var(--paper);
		overflow: hidden;
	}
	.picture img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		position: absolute;
		padding: 1%;
	}
	.tail {
		position: absolute;
		left: 52%;
		top: 14%;
		width: 96%;
		aspect-ratio: 2.4;
		background: var(--comet);
		mask: url(../assets/dust.webp) center/cover;
		transform: rotate(-39deg);
		transform-origin: 10% 50%;
	}
	.article {
		padding: 5%;
		font-size: min(4.5cqw, 8cqh);
	}
	.article strong {
		display: block;
		font: 370 3em/1.2 var(--font-display);
		letter-spacing: 0.012em;
		margin-top: 0.2em;
	}
	.article p {
		font-size: 0.83em;
		line-height: 1.4;
		color: inherit;
		width: 44%;
	}
	.music {
		display: flex;
		align-items: center;
		gap: 7%;
		padding: 6%;
		height: 100%;
		font: 4cqw/1.55 var(--font-body);
		color: var(--text-2);
	}
	.music strong {
		font: 500 7cqw/1.2 var(--font-display);
		color: var(--text-1);
		display: block;
	}
	.record {
		border-radius: 50%;
		width: 39%;
		aspect-ratio: 1;
		/* Measure from the centre to the rim, with a floor for small thumbnails. */
		--pitch: max(4px, 4%);
		--groove: color-mix(in srgb, var(--unfocused) 60%, var(--photo));
		background:
			radial-gradient(
				circle closest-side,
				var(--paper) 3%,
				var(--comet) 4% 37%,
				transparent 39% 89%,
				var(--photo) 100%
			),
			repeating-radial-gradient(
				circle closest-side in srgb,
				var(--photo) 0,
				var(--groove) calc(var(--pitch) / 2),
				var(--photo) var(--pitch)
			);
	}
	.track {
		height: 0.7cqw;
		background: linear-gradient(to right, var(--accent) var(--played), var(--border-1) var(--played));
		margin: 3cqw 0;
	}
	.pin,
	.card {
		position: absolute;
		background: var(--surface);
		display: grid;
		place-items: center;
	}
	.pin {
		right: 0;
		top: 0;
		padding: 2%;
		color: var(--comet);
		font-size: 6cqw;
	}
	.card {
		inset: 0;
		color: var(--text-2);
	}
	.caption {
		position: absolute;
		top: 103%;
		width: 100%;
		text-align: center;
		font: 500 max(2.3cqw, 10px)/1.5 var(--font-body);
		white-space: nowrap;
	}
</style>
