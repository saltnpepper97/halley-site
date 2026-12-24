<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { sky } from '../sky/sky';
	let near: HTMLElement, canvas: HTMLCanvasElement, far: HTMLElement, chart: HTMLElement;
	let wiki = $derived(page.route.id?.split('/')[1] === 'wiki');
	$effect(() => {
		if (!wiki) return sky(canvas, far, chart, near, page.route.id === '/');
		far.style.transform = chart.style.transform = near.style.transform = '';
		canvas.hidden = true;
	});
	let asleep = $state(true);
	onMount(() => {
		const update = () => (asleep = document.hidden);
		update();
		document.addEventListener('visibilitychange', update);
		return () => document.removeEventListener('visibilitychange', update);
	});
</script>

<div aria-hidden="true" class:reading={page.route.id !== '/'} class:asleep class:wiki>
	<i bind:this={far}>
		{#if !wiki}{#each Array(24) as _}<em><s></s></em>{/each}{/if}
	</i>
	<section bind:this={chart}></section>
	<span bind:this={near}></span><canvas bind:this={canvas}></canvas><b></b>
</div>

<style>
	div,
	canvas,
	i,
	section {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	div {
		position: fixed;
		z-index: -1;
		color: var(--text-1);
		overflow: hidden;
	}
	i {
		inset: -16px;
		width: calc(100% + 32px);
		height: calc(100% + 32px);
		opacity: 0.79;
	}
	em,
	s,
	em::before {
		position: absolute;
		left: 0;
		top: 0;
		pointer-events: none;
	}
	em {
		opacity: 0;
	}
	em::before {
		content: '';
		width: 2.25px;
		height: 2.25px;
		transform: translate(-50%, -50%);
		background: currentColor;
		border-radius: 50%;
	}
	em:nth-child(3n)::before {
		width: 3.3px;
		height: 3.3px;
	}
	s {
		width: 100px;
		height: 1px;
		top: -0.5px;
		transform-origin: 0 50%;
		background: currentColor;
		opacity: 0.82;
	}
	section {
		inset: -16px;
		width: calc(100% + 32px);
		height: calc(100% + 32px);
		max-width: none;
		opacity: 0.23;
		background: currentColor;
		mask: url('../assets/chart.svg') center/cover no-repeat;
	}
	canvas {
		width: 900px;
		height: 340px;
		max-width: none;
		transform-origin: 0 0;
	}
	canvas:global([hidden]) {
		display: none;
	}
	div:not(:global(.live)) canvas {
		display: none;
	}
	.reading {
		opacity: 0.32;
	}
	b {
		position: absolute;
		left: 88%;
		top: 12%;
		width: 13vw;
		height: 1px;
		background: linear-gradient(90deg, var(--comet), transparent);
		opacity: 0;
		animation: shoot 47s 16s linear infinite;
	}
	span {
		position: absolute;
		inset: -30px;
		will-change: transform;
		opacity: 0.16;
		animation: twinkle 5s ease-in-out infinite alternate;
	}
	i,
	span {
		background: var(--stars) center / max(1320px, 100%, calc(162.5vh + 52px)) auto no-repeat;
	}
	span {
		background-size: max(2200px, 100%, calc(162.5vh + 98px)) auto;
		background-position: 24% 78%;
	}
	@keyframes twinkle {
		to {
			opacity: 0.36;
		}
	}
	div:not(.reading) b,
	.wiki b {
		display: none;
	}
	i,
	section {
		will-change: transform;
	}
	.wiki span,
	.asleep span,
	.asleep b {
		animation-play-state: paused;
	}
	@keyframes shoot {
		0% {
			transform: rotate(-27deg);
		}
		0.4% {
			opacity: 1;
		}
		2%,
		100% {
			transform: translate(-55vw, 28vw) rotate(-27deg);
			opacity: 0;
		}
	}
</style>
