<script module lang="ts">
	let active: HTMLVideoElement | undefined;
</script>

<script lang="ts">
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import {
		PlayIcon,
		PauseIcon,
		ArrowCounterClockwiseIcon,
		CornersOutIcon,
		CornersInIcon,
	} from 'phosphor-svelte';
	let { topic, caption, description }: { topic: string; caption: string; description: string } =
		$props();
	let root: HTMLDivElement, video: HTMLVideoElement;
	let ready = $state(false),
		theme = $state('dark'),
		playing = $state(false),
		ended = $state(false),
		full = $state(false),
		failed = $state(false),
		idle = $state(false);
	let elapsed = $state(0),
		duration = $state(12),
		buffer = $state(0),
		rate = $state(1);
	const path = (mode: string) => base + '/films/' + topic + '-' + mode;
	const clock = (n: number) => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
	let action = $derived(ended ? 'Replay' : playing ? 'Pause' : 'Play');
	let timer: ReturnType<typeof setTimeout>, pending: number | undefined;
	function wake() {
		idle = false;
		clearTimeout(timer);
		if (playing) timer = setTimeout(() => (idle = true), 2000);
	}
	function seek(n: number) {
		elapsed = Math.max(0, Math.min(n, duration));
		ended = elapsed === duration;
		if (video.readyState >= 1) video.currentTime = elapsed;
		else pending = elapsed;
		wake();
	}
	function load() {
		failed = false;
		pending = elapsed;
		buffer = 0;
		const extension = video.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4';
		// Changing preload first can start Chromium's deferred native fallback.
		video.src = path(theme) + '.' + extension;
		video.preload = 'auto';
		video.load();
	}
	function play() {
		if (active !== video) active?.pause();
		active = video;
		video.playbackRate = rate;
		video.play().catch((e) => {
			if (e.name !== 'AbortError') failed = true;
		});
	}
	function toggle() {
		if (!video.paused && !failed) {
			video.pause();
			return;
		}
		if (ended || video.ended) seek(0);
		if (!video.hasAttribute('src') || failed) load();
		play();
	}
	function metadata() {
		if (Number.isFinite(video.duration)) duration = video.duration;
		video.playbackRate = rate;
		if (pending !== undefined) {
			const position = pending;
			pending = undefined;
			seek(position);
		}
	}
	function progress() {
		const ranges = video.buffered;
		buffer = ranges.length ? ranges.end(ranges.length - 1) : 0;
	}
	function changeTheme() {
		const mode = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
		if (mode === theme) return;
		theme = mode;
		if (video.hasAttribute('src')) {
			const resume = !video.paused;
			elapsed = pending ?? video.currentTime;
			load();
			if (resume) play();
		}
	}
	async function fullscreen() {
		if (document.fullscreenElement === root) await document.exitFullscreen();
		else if (root.requestFullscreen) await root.requestFullscreen();
		else (video as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.();
	}
	function keyboard(e: KeyboardEvent) {
		if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
		const key = e.key.toLowerCase();
		if (key === ' ' && e.target instanceof HTMLButtonElement) return;
		if (e.repeat && !key.startsWith('arrow')) return;
		if (key === ' ' || key === 'k') toggle();
		else if (key === 'f') fullscreen();
		else if (key === 'arrowright' || key === 'arrowleft')
			seek(elapsed + (key === 'arrowright' ? 1 : -1));
		else return;
		e.preventDefault();
		wake();
	}
	onMount(() => {
		const container = root,
			media = video;
		changeTheme();
		ready = true;
		const observer = new MutationObserver(changeTheme);
		observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		const update = () => {
			full = document.fullscreenElement === root;
			wake();
		};
		document.addEventListener('fullscreenchange', update);
		root.addEventListener('keydown', keyboard);
		return () => {
			observer.disconnect();
			clearTimeout(timer);
			container.removeEventListener('keydown', keyboard);
			document.removeEventListener('fullscreenchange', update);
			media.pause();
			if (active === media) active = undefined;
		};
	});
</script>

<figure>
	<div
		class="player"
		role="group"
		aria-label={caption}
		bind:this={root}
		onpointermove={wake}
		onpointerdown={wake}
		onfocusin={wake}
		class:idle={playing && idle}
	>
		<div class="picture">
			<!-- Silent illustrations have a text equivalent in the caption. -->
			<video
				bind:this={video}
				controls={!ready}
				muted
				playsinline
				preload="none"
				style:--still={"url('" + path('dark') + ".jpg')"}
				aria-label={caption}
				aria-describedby={'film-' + topic}
				poster={ready ? path(theme) + '.jpg' : undefined}
				onloadedmetadata={metadata}
				onprogress={progress}
				ontimeupdate={() => {
					if (pending === undefined) elapsed = video.currentTime;
				}}
				onplay={() => {
					playing = true;
					wake();
				}}
				onpause={() => (playing = !video.paused)}
				onended={() => {
					ended = true;
					playing = false;
				}}
				onerror={() => {
					failed = true;
					playing = false;
					ended = false;
				}}
			>
				{#if !ready}
					<source src={path('dark') + '.webm'} type="video/webm" />
					<source src={path('dark') + '.mp4'} type="video/mp4" />
				{/if}
			</video>
			{#if ready}
				<button class="hit" aria-keyshortcuts="Space K" aria-label={action + ' video'} onclick={toggle}>
					{#if !playing}<span>
							{#if ended}<ArrowCounterClockwiseIcon size={32} />{:else}<PlayIcon
									size={32}
									weight="fill"
								/>{/if}
						</span>{/if}
				</button>
			{/if}
			{#if failed}<div class="error" role="alert">Video could not load. Press play to retry.</div>{/if}
		</div>
		{#if ready}
			<div class="controls">
				<button aria-label={action} onclick={toggle}>
					{#if ended}<ArrowCounterClockwiseIcon />{:else if playing}<PauseIcon
							weight="fill"
						/>{:else}<PlayIcon weight="fill" />{/if}
				</button>
				<input
					type="range"
					min="0"
					max={duration}
					step=".01"
					value={elapsed}
					aria-label="Seek"
					aria-valuetext={clock(elapsed) + ' of ' + clock(duration)}
					style:--time={(elapsed / duration) * 100 + '%'}
					style:--loaded={(buffer / duration) * 100 + '%'}
					oninput={(e) => seek(e.currentTarget.valueAsNumber)}
				/>
				<span>{clock(elapsed)} / {clock(duration)}</span>
				<button
					aria-label={'Playback speed ' + rate + '×'}
					onclick={() => {
						rate = rate === 1 ? 0.5 : 1;
						video.playbackRate = rate;
					}}
				>
					{rate}×
				</button>
				<button
					aria-keyshortcuts="F"
					aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
					onclick={fullscreen}
				>
					{#if full}<CornersInIcon />{:else}<CornersOutIcon />{/if}
				</button>
			</div>
		{/if}
	</div>
	<figcaption>{caption}<span id={'film-' + topic}>{description}</span></figcaption>
</figure>

<style>
	figure {
		margin: 1.6rem 0 2.3rem;
	}
	.player {
		border: 1px solid var(--border-1);
		border-radius: var(--radius-md);
		background: var(--bg-1);
		overflow: hidden;
		color: var(--text-1);
		display: flex;
		flex-direction: column;
	}
	.picture {
		position: relative;
		aspect-ratio: 8/5;
		min-height: 0;
	}
	video {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	:global(html:not([data-theme])) video {
		background: var(--still) center / contain no-repeat;
	}
	.player:fullscreen .picture {
		flex: 1;
		aspect-ratio: auto;
	}
	.player button {
		display: grid;
		place-items: center;
		margin: 0;
		float: none;
		padding: 0;
		min-width: 44px;
		min-height: 44px;
		color: inherit;
		font-size: inherit;
	}
	.player .hit {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.hit span {
		display: grid;
		place-items: center;
		width: clamp(56px, 6vw, 80px);
		aspect-ratio: 1;
		border-radius: 50%;
		background: var(--comet);
		color: var(--on-accent);
		box-shadow: var(--shadow-1);
	}
	.controls {
		display: flex;
		align-items: center;
		background: var(--surface);
		font: 500 0.85rem var(--font-body);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		padding: 2px 6px;
		transition: opacity 0.2s;
	}
	.controls :global(svg) {
		width: 21px;
		height: 21px;
	}
	.controls button:hover {
		color: var(--accent);
	}
	.idle:not(:has(:focus-visible)) .controls {
		opacity: 0;
		pointer-events: none;
	}
	.player :focus-visible {
		outline-offset: -3px;
	}
	input {
		flex: 1;
		min-width: 44px;
		height: 44px;
		appearance: none;
		cursor: pointer;
		margin: 0 10px 0 0;
		background: linear-gradient(
				to right,
				var(--accent) var(--time),
				var(--text-3) var(--time) var(--loaded),
				var(--border-1) var(--loaded)
			)
			center/100% 4px no-repeat;
	}
	input::-webkit-slider-thumb {
		appearance: none;
		width: 13px;
		height: 13px;
		border-radius: 50%;
		background: var(--accent);
	}
	input::-moz-range-thumb {
		width: 13px;
		height: 13px;
		border: none;
		border-radius: 50%;
		background: var(--accent);
	}
	.error {
		position: absolute;
		bottom: 0;
		background: var(--surface);
		width: 100%;
		text-align: center;
		pointer-events: none;
		font-size: var(--small);
	}
	figcaption {
		font-size: var(--small);
		color: var(--text-2);
		margin-top: 0.65rem;
	}
	figcaption span {
		position: absolute;
		clip-path: inset(50%);
		width: 1px;
		height: 1px;
		overflow: hidden;
	}
</style>
