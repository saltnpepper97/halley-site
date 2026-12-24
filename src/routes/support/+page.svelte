<script lang="ts">
	import { GithubLogoIcon, CoffeeIcon, ArrowUpRightIcon } from 'phosphor-svelte';
	import { base } from '$app/paths';
	const repo = 'https://github.com/saltnpepper97/halley';
</script>

<svelte:head>
	<title>Support Halley</title><meta
		name="description"
		content="Support independent development of Halley with a contribution, a bug report or a little time."
	/>
</svelte:head>
<main class="wrap">
	<div class="return" aria-hidden="true">
		<svg viewBox="0 0 500 200" fill="none" stroke="currentColor">
			<ellipse cx="245" cy="100" rx="234" ry="56" opacity=".44" stroke-width=".8" />
			<ellipse
				cx="245"
				cy="100"
				rx="228"
				ry="50"
				opacity=".54"
				stroke-width="3"
				stroke-dasharray=".6 8"
			/>
			<circle cx="32" cy="100" r="9" opacity=".65" /><circle
				cx="32"
				cy="100"
				r="3"
				fill="currentColor"
			/>
		</svg>
	</div>
	<h1>Support Halley</h1>
	<p>
		Halley is free software, made independently by one person. If it’s become a place you like to work,
		you can support its development with a one-time or monthly contribution.
	</p>
	<div class="choices">
		<a href="https://github.com/sponsors/saltnpepper97">
			<GithubLogoIcon />GitHub Sponsors<ArrowUpRightIcon />
		</a>
		<a href="https://ko-fi.com/dustinpilgrim"><CoffeeIcon />Ko-fi<ArrowUpRightIcon /></a>
	</div>
	<section>
		<h2>Other ways to help</h2>
		<div>
			<p>
				<a href="{base}/wiki/install/">Try Halley</a> and <a href="{repo}/issues">report what breaks</a>.
				A few steps that let someone else reproduce the problem are especially helpful.
			</p>
			<p>
				If you found a confusing instruction or fixed a bug, <a href={repo}>
					send a change to the docs or code
				</a>. You can also star the project on GitHub or tell a friend who might like it.
			</p>
		</div>
	</section>
</main>

<style>
	main {
		position: relative;
	}
	.return {
		position: absolute;
		right: -3%;
		top: 7%;
		width: 41%;
		transform: rotate(-24deg);
		color: var(--text-3);
		pointer-events: none;
	}
	.return:after {
		content: '';
		position: absolute;
		left: 68%;
		top: 29%;
		width: 44%;
		aspect-ratio: 900/340;
		background: url('../../lib/assets/dust.webp') center/contain no-repeat;
		transform: rotate(7deg);
		transform-origin: left center;
	}
	@media (max-width: 1060px) {
		.return {
			width: 27%;
			top: 14%;
			right: 1%;
		}
		main.wrap > p {
			max-width: 69%;
		}
	}
	@media (max-width: 760px) {
		.return {
			position: relative;
			top: auto;
			width: 60%;
			margin: 0 auto 2rem;
		}
		main.wrap > p {
			max-width: none;
		}
	}
	main {
		max-width: 990px;
		padding-block: clamp(3rem, 11vh, 9rem);
	}
	main > p {
		font-size: var(--lead);
		max-width: 33em;
		margin-top: 1.2rem;
	}
	.choices,
	section {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 6%;
	}
	.choices {
		margin-block: clamp(2.5rem, 8vh, 6rem) clamp(4rem, 11vh, 8rem);
	}
	.choices a {
		display: flex;
		align-items: center;
		gap: 0.8em;
		font: 420 clamp(1.65rem, 3vw, 2.3rem) var(--font-display);
		padding: 1.65rem 0;
		border-block: 1px solid var(--border-1);
	}
	.choices a:hover {
		border-color: var(--accent);
	}
	.choices :global(svg:last-child) {
		margin-left: auto;
		color: var(--accent);
		width: 0.7em;
	}
	section p + p {
		margin-top: 1rem;
	}
	section a {
		text-decoration: underline;
		text-decoration-color: var(--accent);
		text-underline-offset: 4px;
		color: var(--text-1);
	}
	@media (max-width: 760px) {
		.choices,
		section {
			grid-template-columns: 1fr;
		}
		.choices a + a {
			border-top: none;
		}
		section {
			gap: 1rem;
		}
	}
</style>
