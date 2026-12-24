<script lang="ts">
	import Name from '../components/Name.svelte';
	import { ArrowDownIcon } from 'phosphor-svelte';
</script>

<section class="hero">
	<div class="comet" aria-hidden="true"></div>
	<div class="wrap">
		<h1 aria-label="Halley"><span aria-hidden="true"><Name /></span></h1>
		<p>A quiet desktop that leaves room for you.</p>
		<small>A Wayland compositor for Linux, written in Rust.</small>
		<a href="#install">Install Halley <ArrowDownIcon weight="bold" size={18} /></a>
	</div>
	<a class="down" href="#field" aria-label="Explore the Field"><ArrowDownIcon size={23} /></a>
</section>

<style>
	.hero {
		min-height: 100svh;
		overflow: clip;
		margin-top: calc(-1 * var(--header-height));
		position: relative;
		display: grid;
		align-items: center;
		padding-block: calc(3rem + var(--header-height)) 12svh;
	}
	@media (min-aspect-ratio: 1/1) {
		.hero .wrap {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
		}
		.hero :is(p, small) {
			max-width: 48vw;
		}
	}
	.wrap {
		position: relative;
		padding-left: 4%;
	}
	h1 > span {
		font-size: min(1em, 16.5vw, 19rem, 325px);
	}
	@media (max-aspect-ratio: 1/1) {
		h1 > span {
			font-size: min(1em, 29vw);
		}
	}
	.wrap {
		text-shadow:
			0 1px 5px var(--bg-1),
			0 0 14px var(--bg-1);
	}
	a {
		text-shadow: none;
	}
	h1 {
		font-size: min(15.2vw, 18rem);
		font-weight: 370;
		letter-spacing: 0.012em;
		line-height: 1.14;
		margin-left: -0.043em;
	}
	p {
		text-wrap: balance;
		font-size: clamp(1.1rem, 1.83vw, 2.2rem);
		color: var(--text-1);
		letter-spacing: -0.012em;
		line-height: 1.35;
	}
	small {
		display: block;
		font-size: clamp(0.9rem, 1.08vw, 1.16rem);
		color: var(--text-2);
		margin-top: 0.7rem;
	}
	a {
		display: inline-flex;
		align-items: center;
		gap: 1.6rem;
		margin-top: 2rem;
		padding: 0.85rem 1.35rem;
		font-size: 0.95rem;
		font-weight: 560;
		background: var(--comet);
		box-shadow:
			0 0 0 8px var(--bg-1),
			0 0 20px 12px var(--bg-1);
		color: var(--on-accent);
		border-radius: var(--radius-md);
	}
	a:hover {
		background: var(--text-1);
		color: var(--bg-1);
	}
	.down {
		position: absolute;
		left: 50%;
		bottom: 3svh;
		transform: translateX(-50%);
		background: none;
		color: var(--text-2);
		padding: 0.5rem;
	}
	.down:hover {
		background: none;
		color: var(--accent);
	}
	.comet {
		position: absolute;
		left: 64%;
		top: 51%;
		transform-origin: 8.89% 36.47%;
		width: 65vw;
		aspect-ratio: 900/340;
		transform: translate(-8.89%, -36.47%) rotate(-20deg);
		pointer-events: none;
		background: url('../assets/dust.webp') center/contain no-repeat;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(html[data-theme]) .comet {
			display: none;
		}
	}
	@media (max-aspect-ratio: 1/1) {
		.hero {
			align-items: end;
			padding-bottom: max(5rem, 11svh);
			padding-top: max(42svh, calc(var(--header-height) + 9rem));
		}
		.comet {
			width: 115vw;
			top: 33%;
			left: 48%;
		}
		h1 {
			font-size: 23vw;
		}
		.wrap {
			padding: 0;
		}
	}
	@media (max-width: 600px) {
		h1 {
			font-size: 27vw;
		}
		small {
			font-size: 0.81rem;
		}
		p {
			font-size: 1.06rem;
		}
		.comet {
			width: 142vw;
			left: 38%;
		}
	}
</style>
